const roleMiddleware = (...roles) => {
    const flatRoles = roles.flat();
    return (req, res, next) => {
        if (!req.user || !flatRoles.includes(req.user.role)) {
            return res.status(403).json({ message: 'Access denied: Insufficient permissions' });
        }
        next();
    };
};

module.exports = roleMiddleware;
