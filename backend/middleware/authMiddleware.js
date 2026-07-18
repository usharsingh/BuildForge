function isAuthenticated(req, res, next) {
  if (req.session && req.session.user) {
    next();
  } else {
    res.status(401).json({ message: 'Login required to post reviews.' });
  }
}

module.exports = isAuthenticated;

function requireLogin(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.status(401).json({ error: 'You must be logged in to submit a review' });
  }
  next();
}
// Middleware to check login
function ensureLoggedIn(req, res, next) {
  if (!req.session.user) {
    return res.status(401).send('Login required');
  }
  next();
}

// Add review (protected)
router.post('/:engineerId', ensureLoggedIn, (req, res) => {
  // existing code to insert review
});
