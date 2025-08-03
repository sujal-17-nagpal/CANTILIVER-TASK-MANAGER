Task Manager Client Application (React with Firebase)
This React-based frontend serves as the interface for a Task Manager system powered by Firebase. The app incorporates user authentication and offers full task lifecycle management—including task creation, viewing, editing, and deletion—alongside dynamic filtering and sorting capabilities.

Key Capabilities
User Authentication:

Register new accounts using email and password credentials.

Secure login and logout mechanisms.

Supports anonymous sign-ins to facilitate initial setup within the Canvas environment.

Task Operations (Create, Read, Update, Delete):

Add fresh tasks by providing a title.

Display all tasks with options to filter by status: all, in progress, or completed.

Edit existing tasks, including toggling completion and updating titles.

Permanently delete tasks as needed.

Task Organization:

Filter task lists by categories such as "All", "Active", or "Completed".

Arrange tasks in order of most recent, oldest first, or alphabetically by title.

Additional Highlights
Responsive layout crafted with Tailwind CSS to ensure seamless usage across devices like smartphones, tablets, and desktops.

Real-time synchronization harnessing Firebase Firestore listeners for instant reflection of changes on the task list.

Tasks are tied exclusively to the authenticated user, maintaining robust data separation and privacy.

User interactions are enhanced with custom modal dialogs that communicate successes, errors, and other feedback clearly.

Technologies Integrated
Frontend Framework: React.js

Styling: Tailwind CSS

Backend Services: Firebase Authentication and Cloud Firestore for data storage
