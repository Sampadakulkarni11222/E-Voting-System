import { useState, useEffect } from 'react';

function Vote() {
  const [candidates, setCandidates] = useState([]);

  useEffect(() => {
    const fetchCandidates = async () => {
      const res = await fetch('http://localhost:3000/api/admin/results');
      const data = await res.json();
      setCandidates(data);
    };
    fetchCandidates();
  }, []);

  const handleVote = async (id) => {
    const res = await fetch('http://localhost:3000/api/vote', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': localStorage.getItem('token')
      },
      body: JSON.stringify({ candidateId: id }),
    });

    if (res.ok) {
      alert('Vote submitted');
    } else {
      const msg = await res.text();
      alert(msg || 'Vote failed');
    }
  };

  return (
    <div className="container">
      <h2>Vote</h2>
      {candidates.length > 0 ? (
        candidates.map((c) => (
          <button key={c._id} onClick={() => handleVote(c._id)}>
            Vote for {c.name}
          </button>
        ))
      ) : (
        <p>No candidates available</p>
      )}
    </div>
  );
}

export default Vote;
