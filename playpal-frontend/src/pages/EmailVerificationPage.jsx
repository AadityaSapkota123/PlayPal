import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';

export function EmailVerificationPage() {
  const { uidb64, token } = useParams();
  const [status, setStatus] = useState('verifying'); // verifying, success, error

  useEffect(() => {
    const verify = async () => {
      try {
        const res = await fetch(`http://localhost:8000/api/auth/verify-email/${uidb64}/${token}/`);
        if (res.ok) {
          setStatus('success');
        } else {
          setStatus('error');
        }
      } catch (err) {
        setStatus('error');
      }
    };
    verify();
  }, [uidb64, token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full text-center p-8 bg-white shadow-lg rounded-lg">
        {status === 'verifying' && (
          <div className="flex flex-col items-center">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
            <h1 className="text-2xl font-bold text-gray-800">Verifying your email...</h1>
            <p className="text-gray-600 mt-2">Please wait a moment.</p>
          </div>
        )}
        {status === 'success' && (
          <div className="flex flex-col items-center">
            <CheckCircle2 className="w-16 h-16 text-green-500 mb-4" />
            <h1 className="text-2xl font-bold text-gray-800">Email Verified!</h1>
            <p className="text-gray-600 mt-2">Your account is now active. You can now log in.</p>
            <Link to="/login" className="mt-6 inline-block bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700">
              Go to Login
            </Link>
          </div>
        )}
        {status === 'error' && (
          <div className="flex flex-col items-center">
            <XCircle className="w-16 h-16 text-red-500 mb-4" />
            <h1 className="text-2xl font-bold text-gray-800">Verification Failed</h1>
            <p className="text-gray-600 mt-2">The link is invalid or has expired. Please try registering again.</p>
            <Link to="/signup" className="mt-6 inline-block bg-gray-800 text-white px-6 py-2 rounded-md hover:bg-gray-900">
              Go to Signup
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmailVerificationPage;
