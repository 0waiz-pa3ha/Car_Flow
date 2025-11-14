export const allowRoles = (...allowed) => {
  return (req, res, next) => {
    const userRole = req.user?.role;
    if (!userRole) return res.status(403).json({ message: "No role assigned" });
    if (!allowed.includes(userRole)) return res.status(403).json({ message: "Forbidden" });
    next();
  };
};
