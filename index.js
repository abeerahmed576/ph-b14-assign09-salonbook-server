import express from "express";
import { MongoClient, ObjectId } from "mongodb";
import cors from "cors";
import "dotenv/config";
import { createRemoteJWKSet, jwtVerify } from "jose";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const app = express();
const PORT = 8000;

const client = new MongoClient(process.env.MONGODB_URI);

export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.dir(err);
  }
}

app.use(cors());
app.use(express.json());

const mongoClient = await connectToMongoDB();
const db = mongoClient.db("salonbook");
const servicesCollection = db.collection("services");
const appointmentsCollection = db.collection("appointments");
const transactionsCollection = db.collection("transactions");
const usersCollection = db.collection("user");

const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).send({ message: "Unauthorized!" });
  }
  const token = authHeader.split(" ")[1];
  if (!token) {
    return res.status(401).send({ message: "Unauthorized!" });
  }

  const JWKS = createRemoteJWKSet(
    new URL(`${process.env.CLIENT_URL}/api/auth/jwks`),
  );

  let jwtPayload;
  try {
    jwtPayload = await jwtVerify(token, JWKS);
    if (!jwtPayload.payload)
      return res.status(401).send({ message: "Unauthorized!" });
  } catch (error) {
    return res.status(500).send({ message: "Server Error!" });
  }

  const userId = jwtPayload.payload.sub;

  const userQuery = { _id: new ObjectId(userId) };
  const user = await usersCollection.findOne(userQuery);
  if (!user) {
    res.status(401).send({ message: "Unauthorized!" });
    return;
  }

  req.user = user;
  next();
};

const verifyCustomer = async (req, res, next) => {
  if (req.user.role !== "customer") {
    res.status(403).send({ message: "Forbidden" });
    return;
  }
  next();
};

const verifyAdmin = async (req, res, next) => {
  if (req.user.role !== "admin") {
    res.status(403).send({ message: "Forbidden" });
    return;
  }
  next();
};

app.get("/", (req, res) => {
  res.send({ message: "Server is running fine!" });
});

app.get("/services", async (req, res) => {
  // Return only active services by default
  // TOFIX: Return only active services if user.role == customer and all if admin
  const query = {};
  // const query = { status: "active" };

  if (req.query) {
    const { categorySlug, search } = req.query;
    if (categorySlug) {
      query.categorySlug = categorySlug;
    }
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { categoryLabel: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }
  }
  const result = await servicesCollection.find(query).toArray();
  res.send(result);
});

app.get("/services/:id", async (req, res) => {
  const id = req.params.id;
  const query = { _id: new ObjectId(id) };
  const result = await servicesCollection.findOne(query);
  res.send(result);
});

app.post("/services", verifyToken, verifyAdmin, async (req, res) => {
  const newService = req.body;
  const result = await servicesCollection.insertOne(newService);
  res.send(result);
});

app.patch("/services/:id", verifyToken, verifyAdmin, async (req, res) => {
  const { id } = req.params;
  const data = req.body;
  const result = await servicesCollection.updateOne(
    { _id: new ObjectId(id) },
    { $set: data },
  );
  res.send(result);
});

app.delete("/services/:id", verifyToken, verifyAdmin, async (req, res) => {
  const id = req.params.id;
  const query = { _id: new ObjectId(id) };
  const result = await servicesCollection.deleteOne(query);
  res.send(result);
});

app.get(
  "/customer/stats/:id",
  verifyToken,
  verifyCustomer,
  async (req, res) => {
    const id = req.params.id;
    res.send({ total: 0, pending: 0, confirmed: 0, cancelled: 0 });
  },
);

app.get("/admin/stats/:id", verifyToken, verifyAdmin, async (req, res) => {
  const id = req.params.id;
  res.send({
    registeredCustomers: 0,
    activeServices: 0,
    appointmentRequests: 0,
    successfulPayments: 0,
    pendingAppointments: 0,
    confirmedAppointments: 0,
  });
});

app.get("/users", verifyToken, verifyAdmin, async (req, res) => {
  const result = await usersCollection.find({ role: "customer" }).toArray();
  res.send(result);
});

app.patch(
  "/users/block/:userId",
  verifyToken,
  verifyAdmin,
  async (req, res) => {
    const { userId } = req.params;
    const data = req.body;
    const result = await usersCollection.updateOne(
      { _id: new ObjectId(userId) },
      { $set: data },
    );
    res.send(result);
  },
);

app.get("/appointments", verifyToken, verifyAdmin, async (req, res) => {
  const result = await appointmentsCollection.find({}).toArray();
  res.send(result);
});

app.get("/appointments/:userId", verifyToken, async (req, res) => {
  const { userId } = req.params;
  const result = await appointmentsCollection
    .find({ customerId: userId })
    .toArray();
  res.send(result);
});

app.patch(
  "/appointments/cancel/:appointmentId",
  verifyToken,
  async (req, res) => {
    const { appointmentId } = req.params;
    const data = req.body;
    const result = await appointmentsCollection.updateOne(
      { _id: new ObjectId(appointmentId) },
      { $set: data },
    );
    res.json(result);
  },
);

app.patch(
  "/appointments/confirm/:appointmentId",
  verifyToken,
  verifyAdmin,
  async (req, res) => {
    const { appointmentId } = req.params;
    const data = req.body;
    const result = await appointmentsCollection.updateOne(
      { _id: new ObjectId(appointmentId) },
      { $set: data },
    );
    res.json(result);
  },
);

app.post("/appointments", verifyToken, verifyCustomer, async (req, res) => {
  const newAppointment = req.body;
  const prevAppointments = await appointmentsCollection
    .find({ status: "confirmed", serviceId: newAppointment.serviceId })
    .toArray();
  const conflict = prevAppointments.some(
    (item) =>
      item.appointmentDate.date === newAppointment.appointmentDate.date &&
      item.timeSlot.hour24 === newAppointment.timeSlot.hour24,
  );
  if (conflict)
    return res.status(409).send({
      message:
        "The requested service is already booked for the selected date and timeslot.",
    });
  const result = await appointmentsCollection.insertOne(newAppointment);
  res.send(result);
});

app.get("/transactions", verifyToken, verifyAdmin, async (req, res) => {
  const result = await transactionsCollection.find({}).toArray();
  res.send(result);
});

app.post(
  "/transactions/post-payment",
  verifyToken,
  verifyCustomer,
  async (req, res) => {
    const { stripeSessionId } = req.body;

    if (!stripeSessionId) {
      return res.send({ success: false, message: "Session ID is required" });
    }

    const { status, payment_status, metadata } =
      await stripe.checkout.sessions.retrieve(stripeSessionId);

    if (status === "complete" && payment_status === "paid") {
      const existingTransaction = await transactionsCollection.findOne({
        stripeSessionId,
      });
      if (existingTransaction) {
        return res.send({
          success: false,
          message: "Payment already verified",
        });
      }

      const transactionResult = await transactionsCollection.insertOne({
        ...req.body,
      });

      // update the appointment table
      const appointmentQuery = { _id: new ObjectId(metadata.appointmentId) };

      const updatedDoc = {
        $set: {
          paymentStatus: "paid",
        },
      };
      const appointmentUpdateResult = await appointmentsCollection.updateOne(
        appointmentQuery,
        updatedDoc,
      );
      res.send({ success: true, transactionResult, appointmentUpdateResult });
      return;
    }
    res.send({ success: false, message: "Payment verification failed" });
  },
);

app.listen(PORT, () => {
  console.log(`Server is running at ${PORT}`);
});

export default app;
