const testRoute = async (dropId: string) => {
  await Promise.all(
    Array.from({ length: 40 }, () =>
      fetch(`http://localhost:4000/api/drops/${dropId}/unlock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: "nischay" }),
      }),
    ),
  );
};

// you can use this function to test atomicity of the operations on any route
