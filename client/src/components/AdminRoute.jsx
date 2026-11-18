import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

const AdminRoute = ({ children }) => {
    const { user } = useAuth();
    return user && (user.role === 'admin' || user.role === 'instructor') ? children : <Navigate to="/" />;
};

export default AdminRoute;
