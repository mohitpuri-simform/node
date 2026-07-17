import { log } from "console";
import express from "express";
import cookieParser from "cookie-parser";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./config/swagger.js";
import healthRoute from "./handler/routes/health.js";
import { API_VERSION } from "./constants/apiVersion.js";
import fileHandler from "./handler/routes/fileHandler/uploadCSV.js";
import downloadSampleCSV from "./handler/routes/fileHandler/downloadSampleCSV.js";
import registerUser from "./handler/routes/auth/registerUser.js";
import loginUser from "./handler/routes/auth/loginUser.js";
import refreshToken from "./handler/routes/auth/refreshToken.js";
import logout from "./handler/routes/auth/logout.js";
import { checkBearerToken } from "./middleware/Auth/checkBearerToken.js";
import { limiter } from "./utils/rateLimitter.js";
import { secureApp } from "./config/helmet.js";
import { errorHandler } from "./middleware/errorHandler/errorHandler.js";
import { env } from "./config/env.js";
import createEvent from "./handler/routes/events/createEvent.js";
import editEvent from "./handler/routes/events/editEvent.js";
import deleteEvent from "./handler/routes/events/deleteEvent.js";
import listEvents from "./handler/routes/events/listEvents.js";
import getEvent from "./handler/routes/events/getEvent.js";
import getProfile from "./handler/routes/auth/getProfile.js";
import listSessions from "./handler/routes/auth/listSessions.js";
import revokeSession from "./handler/routes/auth/revokeSession.js";
import revokeAllSessions from "./handler/routes/auth/revokeAllSessions.js";
import userEmailSend from "./handler/routes/userVerification/userEmailSend.js";
import userEmailVerify from "./handler/routes/userVerification/userEmailValidation.js";

const port = env.PORT;
const app = express();

app.use(express.json());
app.use(secureApp);
app.use(limiter);
app.use(express.json());
app.use(cookieParser());

// swagger docs -> public, must stay ahead of the bearer-token check
app.use(`${API_VERSION}/docs`, swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// public auth routes -> must stay ahead of the bearer-token check
app.use(API_VERSION, registerUser);
app.use(API_VERSION, loginUser);
app.use(API_VERSION, refreshToken);
app.use(API_VERSION, logout);

// middleware to check for bearer token
app.use(checkBearerToken);

app.use(API_VERSION, userEmailSend);
app.use(API_VERSION, userEmailVerify);

app.use(API_VERSION, healthRoute);
app.use(API_VERSION, fileHandler);
app.use(API_VERSION, downloadSampleCSV);
app.use(API_VERSION, createEvent);
app.use(API_VERSION, editEvent);
app.use(API_VERSION, deleteEvent);
app.use(API_VERSION, listEvents);
app.use(API_VERSION, getEvent);
app.use(API_VERSION, getProfile);
app.use(API_VERSION, listSessions);
app.use(API_VERSION, revokeSession);
app.use(API_VERSION, revokeAllSessions);

// ! Global catch -> Always Keep at end
app.use(errorHandler);

app.listen(port, () => {
  log(`Server runnning on port ${port}`);
});
