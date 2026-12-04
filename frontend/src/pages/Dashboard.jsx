const Dashboard = () => {
  return (
    <div>
      <h1>Welcome back!</h1>

      <p className="muted">
        Continue where you left off.
      </p>

      <div className="card-grid">
        <div className="card">
          <p>Total projects</p>
          <h2>0</h2>
        </div>

        <div className="card">
          <p>Pending tasks</p>
          <h2>0</h2>
        </div>

        <div className="card">
          <p>Work sessions</p>
          <h2>0</h2>
        </div>
      </div>

      <h2>Recent Projects</h2>

      <p>No projects added yet.</p>
    </div>
  );
};

export default Dashboard;