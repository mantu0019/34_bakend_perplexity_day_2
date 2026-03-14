import userModel from "../model/user.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { sendEmail } from "../services/mail.services.js";
 

export async function registerController(req, res) {
  const { username, password, email } = req.body;

  const isEmailExist = await userModel.findOne({
    $or: [{ username }, { email }],
  });

  if (isEmailExist) {
    return res.status(409).json({
      message: "you eamil or username is already exists",
      success: false,
      err: "user already exists",
    });
  }

  const passwordConvertHash = await bcrypt.hash(password, 10);

  const user = await userModel.create({
    username,
    password: passwordConvertHash,
    email,
  });

  const emailVerificationToken = jwt.sign(
    {
      id: user._id,
      email: user.email,
    },
    process.env.JWT_SECRET,
  );

  res.cookie("jwtToken", emailVerificationToken);

  await sendEmail({
    to: email,
    subject: "welcome to perplexity",
    html: `  <p>Hi ${username},</p>
                <p>Thank you for registering at <strong>Perplexity</strong>. We're excited to have you on board!</p>
                <p>Please verify your email address by clicking the link below:</p>
                <a href="http://localhost:3000/api/auth/verify-email?token=${emailVerificationToken}">Verify Email</a>
                <p>If you did not create an account, please ignore this email.</p>
                <p>Best regards,<br>The Perplexity Team</p>`,
  });

  res.status(201).json({
    message: "user registered successfully",
    success: true,
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
    },
  });
}

export async function loginController(req, res) {
  const { email, password } = req.body;

  const user = await userModel.findOne({ email });

  if (!user) {
    return res.status(400).json({
      message: "Not Found Register first",
      success: false,
      err: "some err",
    });
  }

  const passChecking = await bcrypt.compare(password, user.password);

  if (!passChecking) {
    return res.status(400).json({
      message: "your password invalid ",
      success: false,
      err: "some err",
    });
  }


  if(!user.verified){
    return res.status(400).json({

      message:"verify your email before logged in",
      success:false,
      err:"some err"
  
    })
  }




  const token = jwt.sign(
    {
      id: user._id,
      email: user.email,
    },
    process.env.JWT_SECRET,
  );

  res.cookie("jwtToken", token);

  res.status(201).json({
    message: "Logged In successfully",
    success: true,
  });
}


export async function getMeController(req,res){

  const userId = req.user.id
  console.log(userId)

  const user = await userModel.findById(userId)


  if(!user){
    return res.status(404).json({
      message:"user not found",
      success:false,
      err:"some error"
    })
  }
   

  res.status(200).json({
    message:"data fatched successfully",
    success:true,
    user
  })
 




}

export async function verifyEmail(req, res) {
  const { token } = req.query;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await userModel.findOne({ email: decoded.email });

    if (!user) {
      return res.status(400).json({
        message: "invalid token",
        success: false,
        err: "not found",
      });
    }

    user.verified = true;
    await user.save();

    const html = `<h> email verified successfully </h>
               <p> your email has been verified . You can log in to your account.  </p>
                `;

    return res.send(html);
  } catch (err) {
    return res.status(400).json({
      message: "some error",
      success: false,
      err: "some err",
    });
  }
}
