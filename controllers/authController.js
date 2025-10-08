
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('../generated/prisma');
const prisma = new PrismaClient();
const salRounds = 10;
const JWT_SECRET = process.env.JWT_SECRET;

//signup

exports.signup = async (req, res) => {
    const { username, email, password} = req.body;
    try{
        const hash = await bcrypt.hash(password, salRounds);
        const user = await prisma.user.create({
            data : { username,email,password : hash}
        });
        res.status(201).json({message : 'user created', user : {id: user.id, username,email}},)
    }catch(err){
        if(err.code === 'P2002') res.status(400).json({error : 'Email or user name already exist'});
        else res.status(500).json({error : err.message});
    }
}

// login

exports.login = async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Creds invalides' });
    }
    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email },
      JWT_SECRET,
      { expiresIn: '1h' }
    );
    res.json({ token, user: { id: user.id, username, email } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};