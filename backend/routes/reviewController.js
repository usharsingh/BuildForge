const fs = require('fs');
const path = require('path');

const reviewsFile = path.join(__dirname, '../data/reviews.json');

exports.getReviews = (req, res) => {
  const { engineerId } = req.params;
  const allReviews = JSON.parse(fs.readFileSync(reviewsFile));
  const engineerReviews = allReviews.filter(r => r.engineerId === engineerId);
  res.json(engineerReviews);
};

exports.postReview = (req, res) => {
  const { engineerId } = req.params;
  const { rating, text } = req.body;
  const user = req.session.user;

  const allReviews = JSON.parse(fs.readFileSync(reviewsFile));
  allReviews.push({
    engineerId,
    user: user.email,
    name: user.name,
    rating,
    text,
    date: new Date().toISOString()
  });

  fs.writeFileSync(reviewsFile, JSON.stringify(allReviews, null, 2));
  res.json({ message: 'Review added successfully' });
};
