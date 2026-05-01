const membersService = require('../services/members.service');
const historyService = require('../services/history.service');
const { getUserById } = require('../services/user.service');

async function getUserEmail(userId) {
  if (!userId) return 'unknown';
  try {
    const user = await getUserById(userId);
    return user ? user.email || user.name || userId : userId;
  } catch {
    return userId;
  }
}

function getMembers(req, res) {
  const data = membersService.getMembers();
  // Need to handle both sync and async for getMembers
  if (data && data.then) {
    data.then(members => res.json(members)).catch(err => res.status(500).json({ error: err.message }));
  } else {
    res.json(data);
  }
}

async function createMember(req, res) {
  const { email, role, name } = req.body || {};
  if (!email || !email.includes('@')) return res.status(400).json({ error: 'Invalid email' });
  if (!role) return res.status(400).json({ error: 'Role required' });
  
  const member = await membersService.createMember({ email, role, name });
  if (!member) return res.status(500).json({ error: 'Failed to create member' });
  
  historyService.addHistory({
    action: 'create',
    entityType: 'member',
    entityId: member.id,
    entityName: member.email || member.name,
    userEmail: getUserEmail(req.user?.userId),
    userRole: req.user?.role,
    details: { role: member.role }
  });
  
  res.status(201).json(member);
}


async function deleteMember(req, res) {
  const id = req.params.id;
  const removed = await membersService.deleteMember(id);
  if (!removed) return res.status(404).json({ error: 'Not found' });
  
  historyService.addHistory({
    action: 'delete',
    entityType: 'member',
    entityId: id,
    entityName: 'member',
    userEmail: getUserEmail(req.user?.userId),
    userRole: req.user?.role,
    details: { deletedId: id }
  });
  
  res.json({ success: true, removed });
}


async function updateMember(req, res) {
  const id = req.params.id;
  const member = await membersService.updateMember(id, req.body);
  if (!member) return res.status(404).json({ error: 'Not found' });
  
  historyService.addHistory({
    action: 'update',
    entityType: 'member',
    entityId: member.id,
    entityName: 'member',
    userEmail: getUserEmail(req.user?.userId),
    userRole: req.user?.role,
    details: req.body
  });
  
  res.json(member);
}


module.exports = { getMembers, createMember, deleteMember, updateMember };
