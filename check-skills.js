const http = require('http');

http.get('http://localhost:8080/api/v1/skills', (res) => {
  let data = '';
  res.on('data', (chunk) => data += chunk);
  res.on('end', () => {
    try {
      const skills = JSON.parse(data);
      console.log('Total skills:', skills.length);
      skills.forEach(s => {
        console.log(`Skill ID: ${s.id}, Name: ${s.name}, User ID: ${s.user?.id}, Username: ${s.user?.username}`);
      });
    } catch (e) {
      console.error('Error parsing JSON', e);
    }
  });
}).on('error', (err) => {
  console.error('Request Error:', err.message);
});
