const CarouselImage = require('../models/CarouselImage');
const { ApiError, asyncHandler } = require('../utils/helpers');
const { removeUpload, uploadPath } = require('../utils/files');

/** GET /api/carousel  (public, active slides only) */
exports.listPublic = asyncHandler(async (_req, res) => {
  res.json({ success: true, data: await CarouselImage.find({ isActive: true }).sort('order createdAt') });
});

/** GET /api/carousel/admin  (staff, includes hidden slides) */
exports.listAll = asyncHandler(async (_req, res) => {
  res.json({ success: true, data: await CarouselImage.find().sort('order createdAt') });
});

/** POST /api/carousel  (staff, multipart: image, caption?, order?) */
exports.create = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(422, 'Validation failed', { image: 'Image is required' });
  const slide = await CarouselImage.create({
    image: uploadPath(req.file),
    caption: req.body.caption || undefined,
    order: Number.isFinite(+req.body.order) ? +req.body.order : 0,
    createdBy: req.user._id,
  });
  res.status(201).json({ success: true, message: 'Slide added', data: slide });
});

/** PATCH /api/carousel/:id  (staff) body: { caption?, order?, isActive? } */
exports.update = asyncHandler(async (req, res) => {
  const set = {};
  if (req.body.caption !== undefined) set.caption = String(req.body.caption).slice(0, 200);
  if (req.body.order !== undefined && Number.isFinite(+req.body.order)) set.order = +req.body.order;
  if (typeof req.body.isActive === 'boolean') set.isActive = req.body.isActive;
  const slide = await CarouselImage.findByIdAndUpdate(req.params.id, set, { new: true });
  if (!slide) throw new ApiError(404, 'Slide not found');
  res.json({ success: true, data: slide });
});

/** DELETE /api/carousel/:id  (staff) - the model hook deletes the file too */
exports.remove = asyncHandler(async (req, res) => {
  const slide = await CarouselImage.findByIdAndDelete(req.params.id);
  if (!slide) throw new ApiError(404, 'Slide not found');
  res.json({ success: true, message: 'Slide deleted' });
});

exports._removeUpload = removeUpload;
