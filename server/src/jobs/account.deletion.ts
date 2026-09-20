import cron from "node-cron";
import { deleteAccount } from "../controller/user.controller.js";

cron.schedule("*/15 * * * *", async() => {
    await deleteAccount({} as any, {} as any)
})