import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { verifyEsewaPayment, verifyKhaltiPayment } from '../lib/api';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { Button } from '../ui/button';
import { Navbar } from '../components/Navbar';

export function PaymentSuccessPage({ user, onLogout }) {
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [payment, setPayment] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const data = searchParams.get('data');
    const pidx = searchParams.get('pidx');
    
    if (data) {
      verifyEsewa();
    } else if (pidx) {
      verifyKhalti();
    } else {
      setError("No payment data found.");
      setLoading(false);
    }
  }, [searchParams]);

  const verifyEsewa = async () => {
    try {
      const data = searchParams.get('data');
      const result = await verifyEsewaPayment(data);
      setPayment(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const verifyKhalti = async () => {
    try {
      const pidx = searchParams.get('pidx');
      const result = await verifyKhaltiPayment(pidx);
      setPayment(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Navbar user={user} onLogout={onLogout} />
      <div className="max-w-md mx-auto mt-20 p-8 bg-white rounded-2xl shadow-xl text-center">
        {loading ? (
          <div className="space-y-4">
            <Loader2 className="w-12 h-12 text-[#10b981] animate-spin mx-auto" />
            <h2 className="text-2xl font-bold text-[#1e293b]">Verifying Payment...</h2>
            <p className="text-[#64748b]">Please wait while we confirm your transaction with eSewa.</p>
          </div>
        ) : error ? (
          <div className="space-y-4">
            <XCircle className="w-12 h-12 text-red-500 mx-auto" />
            <h2 className="text-2xl font-bold text-[#1e293b]">Payment Verification Failed</h2>
            <p className="text-[#64748b]">{error}</p>
            <Button onClick={() => navigate('/')} className="w-full bg-[#1e293b]">Go Home</Button>
          </div>
        ) : (
          <div className="space-y-6">
            <CheckCircle2 className="w-16 h-16 text-[#10b981] mx-auto" />
            <div>
              <h2 className="text-2xl font-bold text-[#1e293b]">Payment Successful!</h2>
              <p className="text-[#64748b] mt-2">Your transaction has been completed successfully.</p>
            </div>
            
            <div className="bg-[#f8fafc] p-4 rounded-xl border border-[#e2e8f0] text-left space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-[#64748b]">Amount</span>
                <span className="font-bold text-[#1e293b]">NPR {payment.amount}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#64748b]">Transaction ID</span>
                <span className="font-mono text-xs text-[#1e293b]">{payment.transaction_id}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#64748b]">Status</span>
                <Badge className="bg-green-100 text-[#10b981]">COMPLETED</Badge>
              </div>
            </div>

            <Button 
              onClick={() => {
                if (payment.booking) navigate('/');
                else if (payment.enrollment) navigate(`/tournaments/`);
                else navigate('/');
              }} 
              className="w-full bg-[#10b981] hover:bg-[#059669]"
            >
              Continue
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentSuccessPage;

function Badge({ children, className }) {
    return (
      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${className}`}>
        {children}
      </span>
    );
  }
