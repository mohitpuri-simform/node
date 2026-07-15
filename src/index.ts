import { log } from "console";
import express from "express";
import cookieParser from "cookie-parser";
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

const port = env.PORT;
const app = express();

app.use(secureApp);
app.use(limiter);
app.use(express.json());
app.use(cookieParser());

// public auth routes -> must stay ahead of the bearer-token check
app.use(API_VERSION, registerUser);
app.use(API_VERSION, loginUser);
app.use(API_VERSION, refreshToken);
app.use(API_VERSION, logout);

// middleware to check for bearer token
app.use(checkBearerToken);

app.use(API_VERSION, healthRoute);
app.use(API_VERSION, fileHandler);
app.use(API_VERSION, downloadSampleCSV);
app.use(API_VERSION, createEvent);
app.use(API_VERSION, editEvent);
app.use(API_VERSION, deleteEvent);

// ! Global catch -> Always Keep at end
app.use(errorHandler);

app.listen(port, () => {
  log(`Server runnning on port ${port}`);
});
