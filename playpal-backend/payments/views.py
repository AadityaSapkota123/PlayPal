import base64
import hmac
import hashlib
import json
import requests
from django.conf import settings
from rest_framework import views, status, permissions
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from .models import Payment
from .serializers import PaymentSerializer
from api.models import Booking
from tournaments.models import Enrollment
from notifications.models import Notification

# eSewa Config from settings
ESEWA_SECRET_KEY = settings.ESEWA_CONFIG['SECRET_KEY']
ESEWA_MERCHANT_ID = settings.ESEWA_CONFIG['MERCHANT_ID']
ESEWA_URL = settings.ESEWA_CONFIG['URL']

class EsewaPaymentInitView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        payment_type = request.data.get('type') # 'booking' or 'enrollment'
        object_id = request.data.get('id')
        
        if payment_type == 'booking':
            obj = get_object_or_404(Booking, id=object_id, user=request.user)
            amount = obj.total_price
        elif payment_type == 'enrollment':
            obj = get_object_or_404(Enrollment, id=object_id, team__captain=request.user)
            amount = obj.tournament.registration_fee
        else:
            return Response({"detail": "Invalid payment type."}, status=status.HTTP_400_BAD_REQUEST)

        # Create pending payment record
        payment = Payment.objects.create(
            user=request.user,
            booking=obj if payment_type == 'booking' else None,
            enrollment=obj if payment_type == 'enrollment' else None,
            amount=amount,
            payment_method='esewa',
            status='pending'
        )

        # Generate Signature for eSewa v2
        # eSewa v2 signature requires the exact string representation of the total_amount
        # Generate Signature for eSewa v2
        # For eSewa v2, the amount in the signature MUST be the exact string sent in the form.
        # It is highly recommended to use a consistent format like two decimal places if needed,
        # but for whole numbers, eSewa often expects just the integer string.
        
        # Format amount to match what will be in the form (params)
        amount_val = "{:.2f}".format(float(amount)).rstrip('0').rstrip('.')
        
        transaction_uuid = f"PAY-{payment.id}"
        product_code = ESEWA_MERCHANT_ID
        
        # eSewa v2 signature string format: total_amount=VAL,transaction_uuid=VAL,product_code=VAL
        signature_str = f"total_amount={amount_val},transaction_uuid={transaction_uuid},product_code={product_code}"
        
        # DEBUG: Log the signature string to the backend terminal
        print("\n" + "="*50)
        print("ESEWA SIGNATURE DEBUG")
        print(f"Amount: {amount}")
        print(f"Amount Val (in signature): {amount_val}")
        print(f"Signature String: {signature_str}")
        print("="*50 + "\n")
        
        hash_obj = hmac.new(ESEWA_SECRET_KEY.encode(), signature_str.encode(), hashlib.sha256)
        signature = base64.b64encode(hash_obj.digest()).decode()

        frontend_url = getattr(settings, 'FRONTEND_URL', 'http://localhost:5173')

        return Response({
            "payment_url": ESEWA_URL,
            "params": {
                "amount": amount_val,
                "tax_amount": "0",
                "total_amount": amount_val,
                "transaction_uuid": transaction_uuid,
                "product_code": product_code,
                "product_service_charge": "0",
                "product_delivery_charge": "0",
                "success_url": f"{frontend_url}/payment-success",
                "failure_url": f"{frontend_url}/payment-failure",
                "signed_field_names": "total_amount,transaction_uuid,product_code",
                "signature": signature
            }
        })

class KhaltiPaymentInitView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        payment_type = request.data.get('type')
        object_id = request.data.get('id')
        
        if payment_type == 'booking':
            obj = get_object_or_404(Booking, id=object_id, user=request.user)
            amount = int(obj.total_price * 100) # Khalti expects amount in paisa
            product_name = f"Booking for {obj.turf.name}"
        elif payment_type == 'enrollment':
            obj = get_object_or_404(Enrollment, id=object_id, team__captain=request.user)
            amount = int(obj.tournament.registration_fee * 100)
            product_name = f"Enrollment for {obj.tournament.name}"
        else:
            return Response({"detail": "Invalid payment type."}, status=status.HTTP_400_BAD_REQUEST)

        payment = Payment.objects.create(
            user=request.user,
            booking=obj if payment_type == 'booking' else None,
            enrollment=obj if payment_type == 'enrollment' else None,
            amount=amount/100,
            payment_method='khalti',
            status='pending'
        )

        frontend_url = getattr(settings, 'FRONTEND_URL', 'http://localhost:5173')
        
        headers = {
            'Authorization': f'Key {settings.KHALTI_CONFIG["SECRET_KEY"]}',
            'Content-Type': 'application/json',
        }
        
        payload = {
            "return_url": f"{frontend_url}/payment-success",
            "website_url": frontend_url,
            "amount": amount,
            "purchase_order_id": f"PAY-{payment.id}",
            "purchase_order_name": product_name,
            "customer_info": {
                "name": request.user.get_full_name() or request.user.username,
                "email": request.user.email,
            }
        }

        try:
            response = requests.post(settings.KHALTI_CONFIG['URL'], headers=headers, json=payload)
            res_data = response.json()
            
            if response.status_code == 200:
                payment.raw_response = json.dumps(res_data)
                payment.save()
                return Response(res_data)
            else:
                return Response(res_data, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"detail": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class KhaltiPaymentVerifyView(views.APIView):
    def post(self, request):
        pidx = request.data.get('pidx')
        if not pidx:
            return Response({"detail": "pidx is required."}, status=status.HTTP_400_BAD_REQUEST)

        headers = {
            'Authorization': f'Key {settings.KHALTI_CONFIG["SECRET_KEY"]}',
            'Content-Type': 'application/json',
        }
        
        payload = {"pidx": pidx}
        
        try:
            response = requests.post("https://a.khalti.com/api/v2/epayment/lookup/", headers=headers, json=payload)
            res_data = response.json()
            
            if response.status_code == 200 and res_data.get('status') == 'Completed':
                order_id = res_data.get('purchase_order_id')
                payment_id = int(order_id.split('-')[1])
                payment = get_object_or_404(Payment, id=payment_id)
                
                payment.transaction_id = res_data.get('transaction_id')
                payment.status = 'completed'
                payment.raw_response = json.dumps(res_data)
                payment.save()
                
                if payment.booking:
                    payment.booking.status = 'confirmed'
                    payment.booking.save()
                    
                    # Notify Player
                    Notification.objects.create(
                        user=payment.user,
                        notification_type='payment_success',
                        title='Payment Successful!',
                        message=f'Your payment of NPR {payment.amount} for booking at {payment.booking.turf.name} was successful.',
                        link='/my-bookings'
                    )
                elif payment.enrollment:
                    # When paid, the enrollment status moves to 'paid'
                    # The host still needs to approve/is informed of the payment
                    payment.enrollment.status = 'paid'
                    payment.enrollment.save()

                    # Notify Player
                    Notification.objects.create(
                        user=payment.user,
                        notification_type='payment_success',
                        title='Tournament Fee Paid!',
                        message=f'Your payment of NPR {payment.amount} for tournament "{payment.enrollment.tournament.name}" was successful.',
                        link=f'/tournaments/{payment.enrollment.tournament.id}'
                    )
                    
                    # Notify Host
                    Notification.objects.create(
                        user=payment.enrollment.tournament.organizer,
                        notification_type='payment_success',
                        title='Tournament Fee Received',
                        message=f'Team "{payment.enrollment.team.name}" has paid the registration fee for "{payment.enrollment.tournament.name}".',
                        link='/dashboard/host/tournaments'
                    )
                    
                return Response(PaymentSerializer(payment).data)
            else:
                return Response(res_data, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"detail": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class EsewaPaymentVerifyView(views.APIView):
    def get(self, request):
        encoded_data = request.GET.get('data')
        if not encoded_data:
            return Response({"detail": "No data provided."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            decoded_data = json.loads(base64.b64decode(encoded_data).decode())
        except Exception as e:
            return Response({"detail": f"Failed to decode data: {str(e)}"}, status=status.HTTP_400_BAD_REQUEST)
        
        transaction_uuid = decoded_data.get('transaction_uuid')
        if not transaction_uuid:
            return Response({"detail": "transaction_uuid not found in response."}, status=status.HTTP_400_BAD_REQUEST)
            
        payment_id = int(transaction_uuid.split('-')[1])
        payment = get_object_or_404(Payment, id=payment_id)
        
        # Verify status with eSewa API using the new STATUS_URL
        status_url = settings.ESEWA_CONFIG['STATUS_URL']
        params = {
            'product_code': settings.ESEWA_CONFIG['MERCHANT_ID'],
            'total_amount': str(payment.amount),
            'transaction_uuid': transaction_uuid
        }
        
        try:
            response = requests.get(status_url, params=params)
            verification_data = response.json()
            
            if response.status_code == 200 and verification_data.get('status') == 'COMPLETE':
                payment.transaction_id = verification_data.get('ref_id') or decoded_data.get('transaction_code')
                payment.status = 'completed'
                payment.raw_response = json.dumps(verification_data)
                payment.save()
                
                if payment.booking:
                    payment.booking.status = 'confirmed'
                    payment.booking.save()

                    # Notify Player
                    Notification.objects.create(
                        user=payment.user,
                        notification_type='payment_success',
                        title='Payment Successful!',
                        message=f'Your payment of NPR {payment.amount} for booking at {payment.booking.turf.name} was successful.',
                        link='/my-bookings'
                    )
                elif payment.enrollment:
                    # When paid, the enrollment status moves to 'paid'
                    # The host still needs to approve/is informed of the payment
                    payment.enrollment.status = 'paid'
                    payment.enrollment.save()

                    # Notify Player
                    Notification.objects.create(
                        user=payment.user,
                        notification_type='payment_success',
                        title='Tournament Fee Paid!',
                        message=f'Your payment of NPR {payment.amount} for tournament "{payment.enrollment.tournament.name}" was successful.',
                        link=f'/tournaments/{payment.enrollment.tournament.id}'
                    )
                    
                    # Notify Host
                    Notification.objects.create(
                        user=payment.enrollment.tournament.organizer,
                        notification_type='payment_success',
                        title='Tournament Fee Received',
                        message=f'Team "{payment.enrollment.team.name}" has paid the registration fee for "{payment.enrollment.tournament.name}".',
                        link='/dashboard/host/tournaments'
                    )
            else:
                payment.status = 'failed'
                payment.raw_response = json.dumps(verification_data)
                payment.save()
                
        except Exception as e:
            # If verification call fails, we'll mark as pending/failed or handle accordingly
            print(f"Verification API error: {str(e)}")
            payment.status = 'failed'
            payment.save()
        
        return Response(PaymentSerializer(payment).data)
