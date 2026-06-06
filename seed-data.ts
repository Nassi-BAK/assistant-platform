/**
 * Seed script to populate the database with sample data
 * Run: bun seed-data.ts
 */

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function seedData() {
  console.log("🌱 Starting database seed...");

  try {
    // Create sample patients
    const patientNames = [
      { nom: "Ahmed Mohamed", telephone: "+212611223344", email: "ahmed@example.com", gender: "M" },
      { nom: "Fatima Zahra", telephone: "+212711223344", email: "fatima@example.com", gender: "F" },
      { nom: "Hassan Ali", telephone: "+212811223344", email: "hassan@example.com", gender: "M" },
      { nom: "Layla Mansour", telephone: "+212911223344", email: "layla@example.com", gender: "F" },
      { nom: "Mohamed Hassan", telephone: "+212612223344", email: "mhassan@example.com", gender: "M" },
      { nom: "Salma Ibrahim", telephone: "+212712223344", email: "salma@example.com", gender: "F" },
    ];

    console.log("👥 Creating sample patients...");
    const { data: patients, error: patientError } = await supabase
      .from("patients")
      .insert(patientNames)
      .select();

    if (patientError) throw patientError;
    console.log(`✅ Created ${patients?.length ?? 0} patients`);

    // Create sample test requests
    if (patients && patients.length > 0) {
      console.log("📋 Creating sample test requests...");
      const demandesData = patients.slice(0, 4).map((p, i) => ({
        patient_id: p.id,
        test_type: ["Blood Test", "X-Ray", "MRI", "Ultrasound"][i],
        status: i < 2 ? "pending" : "completed",
        notes: `${["Blood Test", "X-Ray", "MRI", "Ultrasound"][i]} requested for diagnosis`,
      }));

      const { data: demandes, error: demandeError } = await supabase
        .from("demandes")
        .insert(demandesData)
        .select();

      if (demandeError) throw demandeError;
      console.log(`✅ Created ${demandes?.length ?? 0} test requests`);

      // Create sample results
      console.log("📂 Creating sample results...");
      const resultatsData = patients.slice(0, 3).map((p) => ({
        patient_id: p.id,
        fichier_url: `https://example.com/lab-results/${p.id}/report.pdf`,
        statut: "envoye",
        pret_a_envoyer: true,
      }));

      const { data: resultats, error: resultatError } = await supabase
        .from("resultats")
        .insert(resultatsData)
        .select();

      if (resultatError) throw resultatError;
      console.log(`✅ Created ${resultats?.length ?? 0} results`);

      // Create sample messages
      console.log("💬 Creating sample messages...");
      const messagesData = [
        {
          patient_id: patients[0].id,
          contenu: "Hello, I have received my lab results. Can you review them please?",
          sender: "patient",
          statut: "envoye",
          direction: "entrant",
          type: "texte",
        },
        {
          patient_id: patients[0].id,
          contenu: "Yes, I have reviewed your results. Everything looks good. Follow-up in 3 months.",
          sender: "assistant",
          statut: "envoye",
          direction: "sortant",
          type: "texte",
        },
        {
          patient_id: patients[1].id,
          contenu: "When will my test results be ready?",
          sender: "patient",
          statut: "envoye",
          direction: "entrant",
          type: "texte",
        },
        {
          patient_id: patients[2].id,
          contenu: "I'm experiencing some discomfort. Should I schedule an appointment?",
          sender: "patient",
          statut: "envoye",
          direction: "entrant",
          type: "texte",
        },
        {
          patient_id: patients[3].id,
          contenu: "Your prescription is ready for pickup at the lab.",
          sender: "assistant",
          statut: "envoye",
          direction: "sortant",
          type: "texte",
        },
      ];

      const { data: messages, error: messageError } = await supabase
        .from("messages")
        .insert(messagesData)
        .select();

      if (messageError) throw messageError;
      console.log(`✅ Created ${messages?.length ?? 0} messages`);

      // Create sample prescriptions
      console.log("💊 Creating sample prescriptions...");
      const prescriptionsData = patients.slice(0, 3).map((p, i) => ({
        patient_id: p.id,
        ordonnance_url: `https://example.com/prescriptions/${p.id}/ordonnance.pdf`,
        priorite: i === 0 ? "urgente" : i === 1 ? "importante" : "normale",
        date_remise: new Date(Date.now() + i * 86400000).toISOString().split('T')[0],
      }));

      const { data: prescriptions, error: prescriptionError } = await supabase
        .from("ordonnances")
        .insert(prescriptionsData)
        .select();

      if (prescriptionError) throw prescriptionError;
      console.log(`✅ Created ${prescriptions?.length ?? 0} prescriptions`);
    }

    console.log("\n✨ Database seeding completed successfully!");
    console.log("🚀 Your dashboard should now show real data.\n");
  } catch (error) {
    console.error("❌ Error during seeding:", error);
    process.exit(1);
  }
}

seedData();
