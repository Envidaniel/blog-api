const { PrismaClient } = require('../generated/prisma');
const prisma = new PrismaClient();

// Create
exports.createPost = async (req, res) => {
  const { title, content, published } = req.body;
  try {
    const post = await prisma.post.create({
      data: {
        title,
        content,
        published: published || false,
        authorId: req.user.id
      }
    });
    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Read all
exports.getPosts = async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  try {
    const posts = await prisma.post.findMany({
      where: { published: true },
      skip: (page - 1) * parseInt(limit),
      take: parseInt(limit),
      include: { author: { select: { username: true } } }
    });
    const total = await prisma.post.count({ where: { published: true } });
    res.json({ data: posts, pagination: { page, limit, total } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Read one
exports.getPost = async (req, res) => {
  try {
    const post = await prisma.post.findUnique({
      where: { id: parseInt(req.params.id) },
      include: { author: { select: { username: true } } }
    });
    if (!post) return res.status(404).json({ error: 'Post pas trouvé' });
    res.json(post);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update
exports.updatePost = async (req, res) => {
  try {
    const post = await prisma.post.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!post) return res.status(404).json({ error: 'Post pas trouvé' });
    if (post.authorId !== req.user.id) return res.status(403).json({ error: 'Pas ton post' });
    const updated = await prisma.post.update({
      where: { id: post.id },
      data: req.body
    });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete
exports.deletePost = async (req, res) => {
  try {
    const post = await prisma.post.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!post) return res.status(404).json({ error: 'Post pas trouvé' });
    if (post.authorId !== req.user.id) return res.status(403).json({ error: 'Pas autorisé' });
    await prisma.post.delete({ where: { id: post.id } });
    res.json({ message: 'Post supprimé' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};