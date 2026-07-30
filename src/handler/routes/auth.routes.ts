import { Router } from "express";
import { checkBearerToken } from "@/middleware/Auth/checkBearerToken.js";
import { registerUser } from "@/handler/controllers/auth/registerUser.controller.js";
import { loginUser } from "@/handler/controllers/auth/loginUser.controller.js";
import { refreshAccessToken } from "@/handler/controllers/auth/refreshAccessToken.controller.js";
import { logoutUser } from "@/handler/controllers/auth/logoutUser.controller.js";
import { getProfile } from "@/handler/controllers/auth/getProfile.controller.js";
import { updateProfile } from "@/handler/controllers/auth/updateProfile.controller.js";
import { listSessions } from "@/handler/controllers/auth/listSessions.controller.js";
import { revokeSession } from "@/handler/controllers/auth/revokeSession.controller.js";
import { revokeAllSessions } from "@/handler/controllers/auth/revokeAllSessions.controller.js";

const router = Router();

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [firstName, lastname, username, email, password, confirmPassword]
 *             properties:
 *               firstName:
 *                 type: string
 *               lastname:
 *                 type: string
 *               username:
 *                 type: string
 *                 minLength: 3
 *               email:
 *                 type: string
 *                 format: email
 *               bio:
 *                 type: string
 *                 maxLength: 1000
 *               pronoun:
 *                 type: string
 *                 enum: [he/him, she/her]
 *               password:
 *                 type: string
 *                 minLength: 8
 *                 description: Must contain at least one uppercase letter and one digit
 *               confirmPassword:
 *                 type: string
 *     responses:
 *       201:
 *         description: User registered successfully
 *       400:
 *         description: Validation failed
 *       409:
 *         description: A user with this email or username already exists
 */
router.post("/auth/register", registerUser);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Log in and receive an access token
 *     description: Sets an httpOnly refresh token cookie and returns a short-lived access token. The refresh token is tied to the requesting device (name and IP are captured for session management).
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     accessToken:
 *                       type: string
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized access denied
 */
router.post("/auth/login", loginUser);

/**
 * @swagger
 * /refresh-token:
 *   post:
 *     summary: Exchange a valid refresh token cookie for a new access token
 *     tags: [Auth]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Access token refreshed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     accessToken:
 *                       type: string
 *       401:
 *         description: Refresh token missing, invalid, expired, or revoked
 */
router.post("/refresh-token", refreshAccessToken);

/**
 * @swagger
 * /logout:
 *   post:
 *     summary: Log out the current device
 *     description: Revokes the refresh token tied to this device's cookie and clears the cookie. Other devices remain logged in.
 *     tags: [Auth]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Logout successful
 */
router.post("/logout", logoutUser);

/**
 * @swagger
 * /profile:
 *   get:
 *     summary: Get the current logged-in user's profile
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/User'
 *       401:
 *         description: Unauthorized access denied
 *       404:
 *         description: User not found
 */
router.get("/profile", checkBearerToken, getProfile);

/**
 * @swagger
 * /profile:
 *   put:
 *     summary: Update the current logged-in user's profile
 *     description: All body fields are optional, but at least one must be provided.
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *               lastname:
 *                 type: string
 *               username:
 *                 type: string
 *                 minLength: 3
 *               bio:
 *                 type: string
 *                 maxLength: 1000
 *               pronoun:
 *                 type: string
 *                 enum: [he/him, she/her]
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/User'
 *       400:
 *         description: Validation failed, or no fields provided to update
 *       401:
 *         description: Unauthorized access denied
 *       409:
 *         description: Username is already taken
 */
router.put("/profile", checkBearerToken, updateProfile);

/**
 * @swagger
 * /list-sessions:
 *   get:
 *     summary: List active sessions (devices) for the current user
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Sessions retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       device_name:
 *                         type: string
 *                         nullable: true
 *                       ip_address:
 *                         type: string
 *                         nullable: true
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                       expires_at:
 *                         type: string
 *                         format: date-time
 *                       isCurrentSession:
 *                         type: boolean
 *       401:
 *         description: Unauthorized access denied
 */
router.get("/list-sessions", checkBearerToken, listSessions);

/**
 * @swagger
 * /revoke-session/{id}:
 *   post:
 *     summary: Log out one specific device/session
 *     description: Revokes a single refresh token belonging to the current user, identified by session id (as returned by GET /list-sessions). Does not affect the user's other sessions or access tokens.
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Session (refresh token) id
 *     responses:
 *       200:
 *         description: Session revoked successfully
 *       400:
 *         description: Invalid session id
 *       401:
 *         description: Unauthorized access denied
 *       404:
 *         description: Session not found, already revoked, or belongs to another user
 */
router.post(
  "/revoke-session/:id",
  checkBearerToken,
  revokeSession,
);

/**
 * @swagger
 * /revoke-all-sessions:
 *   post:
 *     summary: Revoke every session across all devices (account-compromise flow)
 *     description: Bumps the user's token version, instantly invalidating every access token already issued (even unexpired ones), and revokes every refresh token including the one used to make this request. All devices, including the caller's, must log in again.
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All sessions revoked successfully
 *       401:
 *         description: Unauthorized access denied
 */
// Account-compromise flow: invalidates every access token already issued
// (via the token_version bump) and revokes every refresh token, including
// the one belonging to this very request.
router.post(
  "/revoke-all-sessions",
  checkBearerToken,
  revokeAllSessions,
);

export default router;
