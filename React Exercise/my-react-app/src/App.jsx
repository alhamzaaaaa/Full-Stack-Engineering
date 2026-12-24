import "./App.css";

function App() {
  const user = {
    name: "Hamza",
    role: "Full Stack Developer",
    image: "https://i.pravatar.cc/150?img=12",
  };

  return <Dashboard user={user} />;
}

function Dashboard({ user }) {
  return (
    <section>
      <h2>Dashboard</h2>
      <Profile user={user} />
    </section>
  );
}

function Profile({ user }) {
  return (
    <section>
      <h3>Profile</h3>
      <Avatar user={user} />
    </section>
  );
}

function Avatar({ user }) {
  return (
    <div>
      <img src={user.image} alt={user.name} width="80" />
      <h4>{user.name}</h4>
      <p>{user.role}</p>
    </div>
  );
}

export default App;