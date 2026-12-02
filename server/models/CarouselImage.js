const mongoose = require('mongoose');
const { removeUpload } = require('../utils/files');

const schema = new mongoose.Schema(
  {
    image: { type: String, required: true }, // e.g. "uploads/carousel/abc.jpg"
    caption: String,
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

/** Remove the physical file when the record is deleted (doc.deleteOne / findOneAndDelete). */
function removeFile(doc) {
  if (doc && doc.image) removeUpload(doc.image); // ignores missing files, works for disk or MongoDB storage
}
schema.post('findOneAndDelete', removeFile);
schema.post('deleteOne', { document: true, query: false }, function () { removeFile(this); });

module.exports = mongoose.model('CarouselImage', schema);
