import {
  generateContext
} from "../services/reportService.js";

export const exportContext = async (req, res) => {
  const content = await generateContext(req.params.id);

  res.setHeader(
    "Content-Type",
    "text/markdown; charset=utf-8"
  );

  res.setHeader(
    "Content-Disposition",
    'attachment; filename="CONTEXT.md"'
  );

  res.send(content);
};