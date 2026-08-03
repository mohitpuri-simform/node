import { createBullBoard } from "@bull-board/api";
import { BullMQAdapter } from "@bull-board/api/bullMQAdapter";
import { ExpressAdapter } from "@bull-board/express";
import { API_VERSION } from "@/constants/apiVersion.js";
import { emailQueue } from "@/queues/email/emailQueue.js";
import { reportQueue } from "@/queues/report/reportQueue.js";

const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath(`${API_VERSION}/queues`);

createBullBoard({
  queues: [new BullMQAdapter(emailQueue), new BullMQAdapter(reportQueue)],
  serverAdapter,
});

export { serverAdapter as bullBoardAdapter };
