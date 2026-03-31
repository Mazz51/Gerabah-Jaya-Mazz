import { Navigate } from 'react-router-dom';

function ProtectedRoute({ children, requiredRole }) {
    const userData = localStorage.getItem('user');
    const token = localStorage.getItem('token');

    if (!token || !userData) {
        return <Navigate to="/" replace />;
    }

    const user = JSON.parse(userData);

    if (requiredRole && user.role !== requiredRole) {
        return <Navigate to="/home" replace />;
    }

    return children;
}

export default ProtectedRoute;