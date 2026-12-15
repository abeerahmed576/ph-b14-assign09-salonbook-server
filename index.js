import express from "express";
import { MongoClient, ObjectId } from "mongodb";
import cors from "cors";
import "dotenv/config";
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
const servicesCollections = db.collection("services");
const appointmentsCollection = db.collection("appointments");

app.get("/", (req, res) => {
  res.send({ message: "Server is running fine!" });
});

app.get("/services", async (req, res) => {
  // Return only active services by default
  const query = { status: "active" };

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
  const result = await servicesCollections.find(query).toArray();
  res.send(result);
});

app.get("/services/:id", async (req, res) => {
  const id = req.params.id;
  const query = { _id: new ObjectId(id) };
  const result = await servicesCollections.findOne(query);
  res.send(result);
});

app.get("/customer/stats/:id", async (req, res) => {
  const id = req.params.id;
  res.send({ total: 0, pending: 0, confirmed: 0, cancelled: 0 });
});

app.get("/appointments/:userId", async (req, res) => {
  const { userId } = req.params;
  const result = await appointmentsCollection
    .find({ customerId: userId })
    .toArray();
  res.send(result);
});

app.patch("/appointments/cancel/:appointmentId", async (req, res) => {
  const { appointmentId } = req.params;
  const data = req.body;
  const result = await appointmentsCollection.updateOne(
    { _id: new ObjectId(appointmentId) },
    { $set: data },
  );
  res.json(result);
});

app.post("/appointments", async (req, res) => {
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

app.get("/admin/stats/:id", async (req, res) => {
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

app.listen(PORT, () => {
  console.log(`Server is running at ${PORT}`);
});

export default app;
