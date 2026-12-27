import userModel from "../models/user.model.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import tokenBlackListModel from "../models/blacklist.model.js";

/**
 * @username registerUserController
 * @description register a new user except userusername email and password are required
 * @route POST /api/auth/register
 * @access Public
 */
export async function registerUserController(req, res) {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res
      .status(400)
      .json({ message: "Please provide username, email, and password" });
  }
  const isUserAlreadyExists = await userModel.findOne({
    $or: [{ username }, { email }],
  });
  if (isUserAlreadyExists) {
    return res.status(400).json({ message: "User already exists" });
  }
  const hash = await bcrypt.hash(password, 10);
  const user = await userModel.create({ username, email, password: hash });
  return res.status(201).json({ message: "User created successfully", user });

  const token = jwt.sign(
    { id: user._id, username: user.username },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d",
    },
  );
  res.cookie("token", token);

  res.status(201).json({
    id: user._id,
    username: user.username,
    email: user.email,
  });
}

/**
 * @username loginUserController
 * @description login a user except userusername email and password are required
 * @route POST /api/auth/login
 * @access Public
 */
export async function loginUserController(req, res) {
  const { email, password } = req.body;

  const user = await userModel.findOne({ email });

  if (!user) {
    return res.status(400).json({ message: "User not found" });
  }

  //   const isPasswordValid = await bcrypt.compare(password, user.password);
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(400).json({ message: "Invalid email or password" });
  }

  const token = jwt.sign(
    { id: user._id, username: user.username },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d",
    },
  );
  res.cookie("token", token);
  res.status(200).json({
    message: "User logged in successfully",
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
    },
  });
}

/**
 * @username logoutUserControler
 * @description clear token from user cookie and add the token in blacklist
 * @route POST /api/auth/logout
 * @access Public
 */

// export async function logoutUserController(req, res) {
//   const token = req.cookies.token;
//   if (token) {
//     await tokenBlackListModel.create({ token });
//   }
//   res.clearCookie("token");
//   res.status(200).json({
//     message: "User Logged Out Successully",
//   });
// }

export async function logoutUserController(req, res) {
  try {
    const token = req.cookies.token;

    if (token) {
      await tokenBlackListModel.create({ token });
    }

    res.clearCookie("token");
    res.status(200).json({
      message: "User Logged Out Successfully",
    });
  } catch (error) {
    // Log it, but still let the user out — blacklist is a "nice to have"
    console.error("Logout error:", error.message);
    res.clearCookie("token");
    res.status(500).json({
      message: "Logout failed, please try again",
    });
  }
}
