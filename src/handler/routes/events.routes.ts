import { Router } from "express";
import { checkBearerToken } from "@/middleware/Auth/checkBearerToken.js";
import { createEvent } from "@/handler/controllers/events/createEvent.controller.js";
import { editEvent } from "@/handler/controllers/events/editEvent.controller.js";
import { deleteEvent } from "@/handler/controllers/events/deleteEvent.controller.js";
import { getEvent } from "@/handler/controllers/events/getEvent.controller.js";
import { listEvents } from "@/handler/controllers/events/listEvents.controller.js";
import { listRecentEvents } from "@/handler/controllers/events/listRecentEvents.controller.js";

const router = Router();

/**
 * @swagger
 * /create-event:
 *   post:
 *     summary: Create a new event
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, start_time, end_time, event_type]
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               start_time:
 *                 type: string
 *                 format: date-time
 *               end_time:
 *                 type: string
 *                 format: date-time
 *               all_day:
 *                 type: string
 *                 enum: [yes, no]
 *               location:
 *                 type: string
 *               event_type:
 *                 type: string
 *                 enum: [MEETING, PERSONAL, HOLIDAY, SOCIAL, BIRTHDAY, REMINDER]
 *     responses:
 *       201:
 *         description: Event created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/Event'
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized access denied
 */
router.post("/create-event", checkBearerToken, createEvent);

/**
 * @swagger
 * /edit-event/{id}:
 *   put:
 *     summary: Update an existing event
 *     description: All body fields are optional, but at least one must be provided. Only the event's owner can update it.
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               start_time:
 *                 type: string
 *                 format: date-time
 *               end_time:
 *                 type: string
 *                 format: date-time
 *               all_day:
 *                 type: string
 *                 enum: [yes, no]
 *               location:
 *                 type: string
 *               event_type:
 *                 type: string
 *                 enum: [MEETING, PERSONAL, HOLIDAY, SOCIAL, BIRTHDAY, REMINDER]
 *     responses:
 *       200:
 *         description: Event updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/Event'
 *       400:
 *         description: Invalid event id, validation failed, or no fields provided to update
 *       401:
 *         description: Unauthorized access denied
 *       404:
 *         description: Event not found, or belongs to another user
 */
router.put("/edit-event/:id", checkBearerToken, editEvent);

/**
 * @swagger
 * /delete-event/{id}:
 *   delete:
 *     summary: Delete an event
 *     description: Only the event's owner can delete it.
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Event deleted successfully
 *       400:
 *         description: Invalid event id
 *       401:
 *         description: Unauthorized access denied
 *       404:
 *         description: Event not found, or belongs to another user
 */
router.delete(
  "/delete-event/:id",
  checkBearerToken,
  deleteEvent,
);

/**
 * @swagger
 * /get-event/{id}:
 *   get:
 *     summary: Get a single event by id
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Event retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/Event'
 *       400:
 *         description: Invalid event id
 *       401:
 *         description: Unauthorized access denied
 *       404:
 *         description: Event not found, or belongs to another user
 */
router.get("/get-event/:id", checkBearerToken, getEvent);

/**
 * @swagger
 * /list-events:
 *   get:
 *     summary: List the current user's events
 *     description: Returns every matching event, unpaginated. With no filters, returns all of the user's events. year/month/week narrow the results to that period; month and week are mutually exclusive and default to the current year when year is omitted.
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: year
 *         schema:
 *           type: integer
 *       - in: query
 *         name: month
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 12
 *       - in: query
 *         name: week
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 53
 *         description: ISO-8601 week number
 *       - in: query
 *         name: event_type
 *         schema:
 *           type: string
 *           enum: [MEETING, PERSONAL, HOLIDAY, SOCIAL, BIRTHDAY, REMINDER]
 *     responses:
 *       200:
 *         description: Events retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Event'
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized access denied
 */
router.get("/list-events", checkBearerToken, listEvents);

/**
 * @swagger
 * /recent-events:
 *   get:
 *     summary: Get the current user's last 5 visited events
 *     description: Returns events in most-recently-visited order, backed by a Redis cache populated on each get-event view.
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Recently visited events retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Event'
 *       401:
 *         description: Unauthorized access denied
 */
router.get("/recent-events", checkBearerToken, listRecentEvents);

export default router;
