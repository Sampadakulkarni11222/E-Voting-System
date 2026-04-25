import { useState, useEffect } from 'react';

function Admin() {
  const [candidateName, setCandidateName] = useState('');
  const [results, setResults] = useState([]);

  const fetchResults = async () => {
    const res = await fetch('http://localhost:3000/api/admin/results');
    const data = await res.json();
    setResults(data);
  };

  useEffect(() => {
    fetchResults();
  }, []);

  const handleAddCandidate = async () => {
    const res = await fetch('http://localhost:3000/api/admin/candidate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: candidateName }),
    });

    if (res.ok) {
      alert('Candidate added');
      setCandidateName('');
      fetchResults();
    }
  };

  return (
    <div className="container">
      <h2>Admin Panel</h2>
      <input
        placeholder="Candidate Name"
        value={candidateName}
        onChange={(e) => setCandidateName(e.target.value)}
      />
      <button onClick={handleAddCandidate}>Add Candidate</button>
      <button onClick={fetchResults}>Refresh Results</button>
      <div id="results">
        <pre>{JSON.stringify(results, null, 2)}</pre>
      </div>
    </div>
  );
}

export default Admin;
