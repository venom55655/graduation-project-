const { register, login } = require('../services/auth.service');
const { createLog } = require('../services/log.service');

const registerUser = async (req, res) => {
  try {
    const { email, password, role } = req.body;
    const { user, token } = await register({ email, password, role });
    res.status(201).json({ user, token });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // DEBUG: Verify body parsing
    console.log("LOGIN REQUEST BODY:", req.body);
    
    // Log attempt
    await createLog({
      userId: null,
      status: 'Login Attempt',
      method: 'login',
      reason: `Email: ${email}`,
      gateName: 'Web Login'
    });
    
    const { user, token } = await login({ email, password });
    
    // Log success
    await createLog({
      userId: user.id,
      status: 'Login Success',
      method: 'login',
      reason: `Role: ${user.role}`,
      gateName: 'Web Login'
    });
    
    res.json({ user, token });
  } catch (error) {
    // Log failure
    await createLog({
      userId: null,
      status: 'Login Failed',
      method: 'login',
      reason: error.message,
      gateName: 'Web Login'
    });
    
    res.status(401).json({ error: error.message });
  }
};

module.exports = { registerUser, loginUser };
