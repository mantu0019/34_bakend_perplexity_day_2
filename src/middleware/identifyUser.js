import jwt from "jsonwebtoken";
 
export function identifyUser(req, res, next) {
  const token = req.cookies.jwtToken;

  if (!token) {
    return res.status(401).json({
      message: "anauthrized",
      success: false,
      err: "No token provided",
    }); 
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({
      messaga: "Unauthrized",
      success: false,
      err: "some error",
    });
  }
}
