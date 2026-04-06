import { Type } from "@google/genai";

export const toolDefinitions = [
  {
    name: "openWebsite",
    description: "Opens a website in a new tab.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        url: { type: Type.STRING, description: "The full URL of the website to open." },
      },
      required: ["url"],
    },
  },
  {
    name: "getCurrentTime",
    description: "Gets the current time, date, and timezone.",
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },
  {
    name: "setReminder",
    description: "Sets a reminder for the user.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        message: { type: Type.STRING, description: "The reminder message." },
        delaySeconds: { type: Type.NUMBER, description: "Delay in seconds from now." },
      },
      required: ["message", "delaySeconds"],
    },
  },
];

export class ToolExecutor {
  async execute(name: string, args: any): Promise<any> {
    console.log(`Executing tool: ${name}`, args);
    try {
      switch (name) {
        case "openWebsite":
          window.open(args.url, "_blank");
          return { status: "success", message: `Opened ${args.url}` };
        case "getCurrentTime":
          const now = new Date();
          return {
            time: now.toLocaleTimeString(),
            date: now.toLocaleDateString(),
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          };
        case "setReminder":
          console.log(`REMINDER SET: ${args.message} in ${args.delaySeconds}s`);
          return { status: "success", message: "Reminder scheduled (stub)" };
        default:
          throw new Error(`Tool ${name} not found`);
      }
    } catch (error: any) {
      return { status: "error", message: error.message };
    }
  }
}
