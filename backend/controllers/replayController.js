import {
  generateReplay
} from "../services/replayService.js";

export const getReplay = async (req, res) => {
  const replay = await generateReplay(req.params.id);

  res.json(replay);
};