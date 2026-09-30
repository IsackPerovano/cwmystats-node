import { Worker, Job } from "bullmq";
import { prisma } from "../Config/prisma.js"
import { randomUUID } from "node:crypto";

const worker = new Worker('cwmystats')