// ==========================================
// طبقة الاتصال والتعامل مع قاعدة بيانات Supabase
// ==========================================
const SUPABASE_URL = "https://jwlxjeamexopecjsnksr.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_gRsmE4AQGl7P0OS0UvqkBA_IoO8MZdT";

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// دوال تحويل أسماء الأعمدة بين قاعدة البيانات والتطبيق
const mappers = {
  groupFromDb(row) {
    return {
      id: row.id,
      name: row.name,
      groupClass: row.student_class || "",
      days: row.days || "",
      time: row.time || "",
      price: Number(row.price) || 0,
    };
  },

  studentFromDb(row) {
    return {
      id: row.id,
      studentCode: row.student_code,
      studentName: row.student_name,
      studentPhone: row.student_phone || "",
      parentPhone: row.parent_phone || "",
      studentClass: row.student_class || "",
      groupId: row.schedule_id ? String(row.schedule_id) : "",
      studentNotes: row.student_notes || "",
      studentEmail: row.student_email || "",
      studentPassword: row.student_password || "",
      isBlocked: Boolean(row.is_banned),
      status: row.status || "active",
      createdAt: row.created_at || "",
    };
  },

  paymentFromDb(row) {
    const paid = Number(row.paid_amount) || 0;
    return {
      id: row.id,
      studentId: row.student_id,
      month: Number(row.month),
      year: Number(row.year),
      isPaid: paid > 0,
      amount: paid,
      requiredAmount: Number(row.required_amount) || 0,
      paymentDate: row.payment_date || "",
    };
  },

  attendanceFromDb(row) {
    return {
      id: row.id,
      studentId: row.student_id,
      groupId: row.schedule_id ? String(row.schedule_id) : "all",
      date: row.date,
      status: row.status,
      method: row.method || "يدوي",
    };
  },

  qrSessionFromDb(row) {
    return {
      id: row.id,
      token: row.token,
      groupId: row.schedule_id ? String(row.schedule_id) : "all",
      date: row.date,
      active: Boolean(row.active),
      createdAt: row.created_at,
    };
  },

  assignmentFromDb(row) {
    return {
      id: row.id,
      title: row.title,
      targetClass: row.target_class || "الكل",
      maxScore: Number(row.max_score) || 10,
      dueDate: row.due_date || "-",
      questionText: row.question_text || "",
      fileName: row.file_name || "",
      fileUrl: row.file_url || "",
      createdAt: row.created_at ? row.created_at.split("T")[0] : "",
    };
  },

  submissionFromDb(row) {
    return {
      id: row.id,
      assignmentId: row.assignment_id,
      studentId: row.student_id,
      answerText: row.answer_text || "",
      fileName: row.file_name || "",
      fileUrl: row.file_url || "",
      status: row.status || "pending",
      score: row.score !== null && row.score !== undefined ? Number(row.score) : null,
      teacherFeedback: row.teacher_feedback || "",
      submittedAt: row.submitted_at ? row.submitted_at.split("T")[0] : "",
    };
  },

  staffFromDb(row) {
    return {
      id: row.id,
      name: row.name,
      role: row.role,
      email: row.email,
      password: row.password,
      permissions: Array.isArray(row.permissions) ? row.permissions : [],
      isActive: Boolean(row.is_active),
    };
  },
};

// ==========================================
// واجهة التعامل مع الجداول (dbApi)
// ==========================================
const dbApi = {
  // 1. تحميل كل بيانات المنصة دفعة واحدة عند الفتح
  async loadAllData() {
    const [
      groupsRes,
      studentsRes,
      paymentsRes,
      attendanceRes,
      qrRes,
      assignmentsRes,
      submissionsRes,
      staffRes,
    ] = await Promise.all([
      db.from("schedules").select("*").order("id", { ascending: true }),
      db.from("students").select("*").order("id", { ascending: true }),
      db.from("payments").select("*").order("id", { ascending: true }),
      db.from("attendance").select("*").order("id", { ascending: true }),
      db.from("qr_sessions").select("*").order("id", { ascending: false }),
      db.from("assignments").select("*").order("id", { ascending: true }),
      db.from("submissions").select("*").order("id", { ascending: true }),
      db.from("staff_users").select("*").order("id", { ascending: true }),
    ]);

    const firstError =
      groupsRes.error ||
      studentsRes.error ||
      paymentsRes.error ||
      attendanceRes.error ||
      qrRes.error ||
      assignmentsRes.error ||
      submissionsRes.error ||
      staffRes.error;

    if (firstError) throw firstError;

    return {
      groups: (groupsRes.data || []).map(mappers.groupFromDb),
      students: (studentsRes.data || []).map(mappers.studentFromDb),
      payments: (paymentsRes.data || []).map(mappers.paymentFromDb),
      attendance: (attendanceRes.data || []).map(mappers.attendanceFromDb),
      qrSessions: (qrRes.data || []).map(mappers.qrSessionFromDb),
      assignments: (assignmentsRes.data || []).map(mappers.assignmentFromDb),
      submissions: (submissionsRes.data || []).map(mappers.submissionFromDb),
      staffUsers: (staffRes.data || []).map(mappers.staffFromDb),
    };
  },

  // 2. المجموعات (schedules)
  async addGroup(g) {
    const { data, error } = await db
      .from("schedules")
      .insert([
        {
          name: g.name,
          student_class: g.groupClass,
          days: g.days,
          time: g.time,
          price: Number(g.price) || 0,
        },
      ])
      .select()
      .single();
    if (error) throw error;
    return mappers.groupFromDb(data);
  },

  async deleteGroup(id) {
    const { error } = await db.from("schedules").delete().eq("id", id);
    if (error) throw error;
  },

  // 3. الطلاب (students)
  async addStudent(s) {
    const { data, error } = await db
      .from("students")
      .insert([
        {
          student_code: s.studentCode,
          student_name: s.studentName,
          student_phone: s.studentPhone || null,
          parent_phone: s.parentPhone || null,
          student_class: s.studentClass || null,
          schedule_id: s.groupId ? Number(s.groupId) : null,
          student_notes: s.studentNotes || null,
          student_email: s.studentEmail ? s.studentEmail.toLowerCase() : null,
          student_password: s.studentPassword || null,
          is_banned: Boolean(s.isBlocked),
          status: "active",
        },
      ])
      .select()
      .single();
    if (error) throw error;
    return mappers.studentFromDb(data);
  },

  async updateStudent(id, s) {
    const { data, error } = await db
      .from("students")
      .update({
        student_name: s.studentName,
        student_phone: s.studentPhone || null,
        parent_phone: s.parentPhone || null,
        student_class: s.studentClass || null,
        schedule_id: s.groupId ? Number(s.groupId) : null,
        student_notes: s.studentNotes || null,
        student_email: s.studentEmail ? s.studentEmail.toLowerCase() : null,
        student_password: s.studentPassword || null,
      })
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return mappers.studentFromDb(data);
  },

  async setStudentBlock(id, isBlocked) {
    const { error } = await db
      .from("students")
      .update({ is_banned: Boolean(isBlocked) })
      .eq("id", id);
    if (error) throw error;
  },

  // أرشفة الطالب بدل الحذف النهائي للحفاظ على دقة التقارير المالية القديمة
  async archiveStudent(id) {
    const { error } = await db
      .from("students")
      .update({ status: "archived", is_banned: true })
      .eq("id", id);
    if (error) throw error;
  },

  // 4. المدفوعات (payments)
  async upsertPayment(p) {
    const paidAmount = p.isPaid ? Number(p.amount) || 0 : 0;
    const { data, error } = await db
      .from("payments")
      .upsert(
        [
          {
            student_id: Number(p.studentId),
            month: Number(p.month),
            year: Number(p.year),
            required_amount: Number(p.requiredAmount || p.amount) || 0,
            paid_amount: paidAmount,
            payment_date: p.isPaid && p.paymentDate ? p.paymentDate : null,
          },
        ],
        { onConflict: "student_id,month,year" }
      )
      .select()
      .single();
    if (error) throw error;
    return mappers.paymentFromDb(data);
  },

  // 5. الحضور والغياب (attendance)
  async upsertAttendance(rec) {
    const { data, error } = await db
      .from("attendance")
      .upsert(
        [
          {
            student_id: Number(rec.studentId),
            schedule_id: rec.groupId && rec.groupId !== "all" ? Number(rec.groupId) : null,
            date: rec.date,
            status: rec.status,
            method: rec.method || "يدوي",
          },
        ],
        { onConflict: "student_id,date" }
      )
      .select()
      .single();
    if (error) throw error;
    return mappers.attendanceFromDb(data);
  },

  // 6. جلسات الـ QR (qr_sessions)
  async getActiveQrSessions() {
    const { data, error } = await db
      .from("qr_sessions")
      .select("*")
      .eq("active", true);
    if (error) throw error;
    return (data || []).map(mappers.qrSessionFromDb);
  },

  async activateQrSession(session) {
    await db.from("qr_sessions").update({ active: false }).eq("active", true);
    const { data, error } = await db
      .from("qr_sessions")
      .insert([
        {
          token: session.token,
          schedule_id: session.groupId && session.groupId !== "all" ? Number(session.groupId) : null,
          date: session.date,
          active: true,
        },
      ])
      .select()
      .single();
    if (error) throw error;
    return mappers.qrSessionFromDb(data);
  },

  async deactivateAllQrSessions() {
    const { error } = await db.from("qr_sessions").update({ active: false }).eq("active", true);
    if (error) throw error;
  },

  // 7. الواجبات (assignments)
  async addAssignment(a) {
    const { data, error } = await db
      .from("assignments")
      .insert([
        {
          title: a.title,
          target_class: a.targetClass || "الكل",
          max_score: Number(a.maxScore) || 10,
          due_date: a.dueDate && a.dueDate !== "-" ? a.dueDate : null,
          question_text: a.questionText || "",
          file_name: a.fileName || null,
          file_url: a.fileUrl || null,
        },
      ])
      .select()
      .single();
    if (error) throw error;
    return mappers.assignmentFromDb(data);
  },

  async deleteAssignment(id) {
    const { error } = await db.from("assignments").delete().eq("id", id);
    if (error) throw error;
  },

  // 8. تسليمات الطلاب والتصحيح (submissions)
  async addSubmission(sub) {
    const { data, error } = await db
      .from("submissions")
      .insert([
        {
          assignment_id: Number(sub.assignmentId),
          student_id: Number(sub.studentId),
          answer_text: sub.answerText || "",
          file_name: sub.fileName || null,
          file_url: sub.fileUrl || null,
          status: "pending",
        },
      ])
      .select()
      .single();
    if (error) throw error;
    return mappers.submissionFromDb(data);
  },

  async gradeSubmission(id, score, feedback) {
    const { data, error } = await db
      .from("submissions")
      .update({
        score: Number(score),
        teacher_feedback: feedback || "",
        status: "graded",
      })
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return mappers.submissionFromDb(data);
  },

  // 9. المدرسين المساعدين والسكرتارية (staff_users)
  async addStaffUser(u) {
    const { data, error } = await db
      .from("staff_users")
      .insert([
        {
          name: u.name,
          role: u.role,
          email: u.email.toLowerCase(),
          password: u.password,
          permissions: u.permissions || [],
          is_active: true,
        },
      ])
      .select()
      .single();
    if (error) throw error;
    return mappers.staffFromDb(data);
  },

  async updateStaffUser(id, u) {
    const { data, error } = await db
      .from("staff_users")
      .update({
        name: u.name,
        role: u.role,
        email: u.email.toLowerCase(),
        password: u.password,
        permissions: u.permissions || [],
      })
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return mappers.staffFromDb(data);
  },

  async setStaffActive(id, isActive) {
    const { error } = await db
      .from("staff_users")
      .update({ is_active: Boolean(isActive) })
      .eq("id", id);
    if (error) throw error;
  },

  async deleteStaffUser(id) {
    const { error } = await db.from("staff_users").delete().eq("id", id);
    if (error) throw error;
  },

  // 10. رفع ملفات Word / PDF على Supabase Storage (بحد أقصى 10 ميجابايت)
  async uploadFile(file, folder = "assignments") {
    const maxBytes = 10 * 1024 * 1024;
    if (file.size > maxBytes) {
      throw new Error("حجم الملف أكبر من 10 ميجابايت. من فضلك اختر ملفاً أصغر.");
    }
    const ext = file.name.split(".").pop() || "bin";
    const safePath = `${folder}/${Date.now()}_${Math.floor(Math.random() * 10000)}.${ext}`;
    const { error } = await db.storage.from("assignments-files").upload(safePath, file);
    if (error) throw error;

    const { data } = db.storage.from("assignments-files").getPublicUrl(safePath);
    return {
      fileName: file.name,
      fileUrl: data.publicUrl,
    };
  },
};

console.log("Supabase dbApi جاهز للعمل");