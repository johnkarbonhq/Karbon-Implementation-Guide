import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./replit_integrations/auth";
import { registerAuthRoutes } from "./replit_integrations/auth";
import { registerChatRoutes } from "./replit_integrations/chat";
import { api } from "@shared/routes";
import { z } from "zod";
import multer from "multer";

const upload = multer({ storage: multer.memoryStorage() });

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth Setup
  await setupAuth(app);
  registerAuthRoutes(app);
  
  // Chat Integration
  registerChatRoutes(app);

  // === API ROUTES ===

  // Implementation Steps
  app.get(api.steps.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const steps = await storage.getImplementationSteps();
    res.json(steps);
  });

  // User Progress
  app.get(api.progress.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    // @ts-ignore - User type from passport
    const userId = req.user!.claims.sub;
    const progress = await storage.getUserProgress(userId);
    res.json(progress);
  });

  app.post(api.progress.update.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    // @ts-ignore
    const userId = req.user!.claims.sub;

    try {
      const input = api.progress.update.input.parse(req.body);
      const updated = await storage.updateUserProgress(userId, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  // Migration Uploads
  app.get(api.uploads.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    // @ts-ignore
    const userId = req.user!.claims.sub;
    const uploads = await storage.getMigrationUploads(userId);
    res.json(uploads);
  });

  app.post(api.uploads.create.path, upload.single('file'), async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    // @ts-ignore
    const userId = req.user!.claims.sub;
    
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    // Mock processing - in a real app, parse CSV/Excel here
    const validationResults = {
      validRows: 15,
      invalidRows: 2,
      errors: [
        { row: 3, message: "Missing email address" },
        { row: 12, message: "Invalid phone number format" }
      ]
    };

    const created = await storage.createMigrationUpload({
      userId,
      filename: req.file.originalname,
      fileType: 'contacts', // You might want to pass this in body
      status: 'processed',
      validationResults
    });

    res.status(201).json(created);
  });

  // SEED DATA
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const steps = [
    {
      title: "Update Profile",
      description: "Navigate to Your Name > Profile and ensure your job roles and title are correct.",
      category: "Configuration",
      order: 1,
      estimatedTime: "5 mins",
      docUrl: "https://help.karbonhq.com/en/articles/1524503-overview-of-settings"
    },
    {
      title: "Configure Workflow Statuses",
      description: "Go to Settings > Workflow and customize your global statuses (Planned, Ready, In Progress, etc.).",
      category: "Configuration",
      order: 2,
      estimatedTime: "15 mins",
      docUrl: "https://help.karbonhq.com/en/articles/11586003-set-up-your-workflow"
    },
    {
      title: "Set up Email Signature",
      description: "Ensure your email signature in Karbon matches your company branding.",
      category: "Configuration",
      order: 3,
      estimatedTime: "5 mins"
    },
    {
      title: "Export Client Data",
      description: "Export your contacts from your previous system (Outlook, Gmail, Xero, etc.) as CSV/Excel.",
      category: "Data Migration",
      order: 4,
      estimatedTime: "30 mins",
      docUrl: "https://help.karbonhq.com/en/articles/1524449-export-download-and-edit-contact-data"
    },
    {
      title: "Import Contacts",
      description: "Upload your cleaned contact lists (People and Organizations) to Karbon.",
      category: "Data Migration",
      order: 5,
      estimatedTime: "1 hour",
      docUrl: "https://help.karbonhq.com/en/articles/7021103-import-your-client-list"
    },
    {
      title: "Create Work Templates",
      description: "Define your standard operating procedures as Work Templates.",
      category: "Data Migration",
      order: 6,
      estimatedTime: "2 hours",
      docUrl: "https://help.karbonhq.com/en/articles/9467212-work-template-optimization-guide"
    },
    {
      title: "Connect Email",
      description: "Connect your Office 365 or Gmail account to sync emails.",
      category: "Integration",
      order: 7,
      estimatedTime: "5 mins"
    }
  ];

  await storage.seedImplementationSteps(steps);
}
