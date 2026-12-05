'use client'
import React, { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer,
  CartesianGrid, Cell
} from 'recharts'

const supabase = createClient(
  'https://enqmthrbrqmfmitsdplj.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVucW10aHJicnFtZm1pdHNkcGxqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0NTc2MjgsImV4cCI6MjExMjAzMzYyOH0.pFYPfhop0EM-F_6i83AVWB6lS-vPuoeN5W3qoU_DUAQ'
)

// ==================== FIXED USERNAME & PASSWORD CONFIG ====================
const FIXED_USERNAME = 'ADMIN'
const FIXED_PASSWORD = 'STSS2027'
const AUTH_STORAGE_KEY = 'smk_st_thomas_logged_in'

const ALL_CLASSES = [
  
  '1 Amethyst', '1 Sapphire',
  '2 Amethyst', '2 Sapphire',
  '3 Amethyst', '3 Sapphire',
  '4 Amethyst', '4 Sapphire',
  '5 Amethyst', '5 Sapphire'
]

const ALL_FORMS = ['Form 1', 'Form 2', 'Form 3', 'Form 4', 'Form 5']

const ALL_SUBJECTS = [
  { code: 'BM', label: 'Bahasa Melayu' },
  { code: 'English', label: 'English' },
  { code: 'Matematik', label: 'Mathematics' },
  { code: 'SN', label: 'Science' },
  { code: 'Sejarah', label: 'History (Sejarah)' },
  { code: 'Geografi', label: 'Geography' },
  { code: 'RBT', label: 'RBT' },
  { code: 'PJPK', label: 'PJPK' },
  { code: 'PSV', label: 'Visual Arts (PSV)' },
  { code: 'PM/PI', label: 'PM/PI' },
  { code: 'BIO', label: 'Biology' },
  { code: 'CHEMISTRY', label: 'Chemistry' },
  { code: 'FIZIK', label: 'Physics' },
  { code: 'TAMIL', label: 'Tamil' },
  { code: 'AKUAN', label: 'Accounting' },
  { code: 'PNG', label: 'Business (Perniagaan)' },
  { code: 'D&T', label: 'Digital & Technology' }
]

const FORM_COLORS: { [key: string]: string } = {
  'Form 1': '#60a5fa',
  'Form 2': '#34d399',
  'Form 3': '#fb923c',
  'Form 4': '#a855f7',
  'Form 5': '#f43f5e'
}

const getTodayDateString = () => {
  const now = new Date()
  const offset = now.getTimezoneOffset()
  const local = new Date(now.getTime() - offset * 60 * 1000)
  return local.toISOString().split('T')[0]
}

export default function StudentManagerApp() {
  // Fixed Username & Password Auth State
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false)
  const [authChecked, setAuthChecked] = useState<boolean>(false)
  const [loginUsername, setLoginUsername] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [authError, setAuthError] = useState('')

  const [view, setView] = useState<'list' | 'add' | 'edit' | 'profile'>('list')
  const [activeTab, setActiveTab] = useState<'dashboard' | 'attendance' | 'old_students'>('dashboard')

  const [students, setStudents] = useState<any[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedFormFilter, setSelectedFormFilter] = useState<string>('ALL')
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>('ALL')
  const [selectedStudent, setSelectedStudent] = useState<any>(null)

  const [editingStudentId, setEditingStudentId] = useState<number | null>(null)
  const [editReturnView, setEditReturnView] = useState<'list' | 'profile'>('list')
  const [editStudentForm, setEditStudentForm] = useState({
    full_name: '', class_name: '1 Amethyst', religion: '', ic_number: '',
    email: '', parent_phone: '', address: '', dob: ''
  })
  const [updatingStudent, setUpdatingStudent] = useState(false)

  const [selectedDate, setSelectedDate] = useState<string>(getTodayDateString())
  const [attendanceRecords, setAttendanceRecords] = useState<any[]>([])
  const [allAttendanceLogs, setAllAttendanceLogs] = useState<any[]>([])
  const [attendanceClass, setAttendanceClass] = useState<string>('1 Amethyst')
  const [draftStatusMap, setDraftStatusMap] = useState<{ [studentId: number]: 'Present' | 'Late' | 'Absent' }>({})
  const [savingAttendance, setSavingAttendance] = useState(false)

  const [historyStatusFilter, setHistoryStatusFilter] = useState<'ALL' | 'Present' | 'Late' | 'Absent'>('ALL')
  const [historyStudentFilter, setHistoryStudentFilter] = useState<number | 'ALL'>('ALL')

  const [oldStudents, setOldStudents] = useState<any[]>([])
  const [showAddOldForm, setShowAddOldForm] = useState(false)
  const [oldStudentForm, setOldStudentForm] = useState({
    full_name: '',
    ic_number: '',
    last_class: '5 Amethyst',
    graduation_year: String(new Date().getFullYear()),
    phone: '',
    email: ''
  })
  const [oldCertFile, setOldCertFile] = useState<File | null>(null)
  const [uploadingOldCert, setUploadingOldCert] = useState(false)
  const [replacingId, setReplacingId] = useState<number | null>(null)

  const [newStudent, setNewStudent] = useState({
    full_name: '', class_name: '1 Amethyst', religion: '', ic_number: '',
    email: '', parent_phone: '', address: '', dob: ''
  })

  const [records, setRecords] = useState<any[]>([])
  const [marks, setMarks] = useState<any[]>([])
  const [studentAttendanceHistory, setStudentAttendanceHistory] = useState<any[]>([])
  const [selectedExamFormTab, setSelectedExamFormTab] = useState<string>('Form 1')

  const [showRecordForm, setShowRecordForm] = useState(false)
  const [recInput, setRecInput] = useState({ kesalahan: '', tindakan: '', guru_perekod: '' })

  const [showMarkForm, setShowMarkForm] = useState(false)
  const [markInput, setMarkInput] = useState({
    form_level: 'Form 1', subject: 'BM', exam_type: 'Mid-Year', score: ''
  })

  // Check local login session on startup
  useEffect(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem(AUTH_STORAGE_KEY) : null
    if (saved === 'true') {
      setIsLoggedIn(true)
    }
    setAuthChecked(true)
  }, [])

  // Load live database records once logged in + auto-refresh every 30s
  useEffect(() => {
    if (!isLoggedIn) return
    fetchStudents()
    fetchAllAttendanceLogs()
    fetchOldStudents()

    const interval = setInterval(() => {
      fetchStudents()
      fetchAllAttendanceLogs()
      fetchOldStudents()
    }, 30000)

    return () => clearInterval(interval)
  }, [isLoggedIn])

  useEffect(() => {
    if (isLoggedIn && selectedDate) {
      fetchAttendanceByDate(selectedDate)
    }
  }, [isLoggedIn, selectedDate, students])

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError('')
    if (loginUsername.trim() === FIXED_USERNAME && loginPassword === FIXED_PASSWORD) {
      localStorage.setItem(AUTH_STORAGE_KEY, 'true')
      setIsLoggedIn(true)
      setLoginPassword('')
    } else {
      setAuthError('Invalid username or password. Please try again.')
    }
  }

  const handleLogout = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY)
    setIsLoggedIn(false)
    setView('list')
  }

  const fetchStudents = async () => {
    const { data } = await supabase.from('students').select('*').order('created_at', { ascending: false })
    if (data) setStudents(data)
  }

  const openEditStudent = (e: React.MouseEvent, student: any, returnTo: 'list' | 'profile' = 'list') => {
    e.stopPropagation()
    const normalized = normalizeStudentClass(student.class_name)
    const matchedClass = ALL_CLASSES.includes(normalized.standardClass)
      ? normalized.standardClass
      : (student.class_name || '1 Amethyst')

    setEditingStudentId(student.id)
    setEditReturnView(returnTo)
    setEditStudentForm({
      full_name: student.full_name || '',
      class_name: matchedClass,
      religion: student.religion || '',
      ic_number: student.ic_number || '',
      email: student.email || '',
      parent_phone: student.parent_phone || '',
      address: student.address || '',
      dob: student.dob || ''
    })
    setView('edit')
  }

  const handleUpdateStudent = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingStudentId) return

    setUpdatingStudent(true)
    const { data, error } = await supabase
      .from('students')
      .update({
        full_name: editStudentForm.full_name,
        class_name: editStudentForm.class_name,
        religion: editStudentForm.religion,
        ic_number: editStudentForm.ic_number,
        email: editStudentForm.email,
        parent_phone: editStudentForm.parent_phone,
        address: editStudentForm.address,
        dob: editStudentForm.dob
      })
      .eq('id', editingStudentId)
      .select()
      .single()

    setUpdatingStudent(false)
    if (error) {
      alert('Failed to update student profile: ' + error.message)
    } else {
      await fetchStudents()
      if (data && selectedStudent?.id === editingStudentId) {
        setSelectedStudent(data)
      }
      setView(editReturnView)
    }
  }

  const fetchOldStudents = async () => {
    const { data } = await supabase
      .from('old_students')
      .select('*')
      .order('graduation_year', { ascending: false })
      .order('created_at', { ascending: false })
    if (data) setOldStudents(data)
  }

  const uploadCertificateFile = async (file: File, icNumber: string) => {
    const ext = file.name.split('.').pop() || 'pdf'
    const safeIc = (icNumber || 'cert').replace(/[^a-zA-Z0-9]/g, '')
    const filePath = `${safeIc}_${Date.now()}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('certificates')
      .upload(filePath, file, { upsert: true })

    if (uploadError) {
      throw new Error(uploadError.message)
    }

    const { data: publicData } = supabase.storage
      .from('certificates')
      .getPublicUrl(filePath)

    return {
      url: publicData.publicUrl,
      name: file.name
    }
  }

  const handleSaveOldStudent = async (e: React.FormEvent) => {
    e.preventDefault()
    setUploadingOldCert(true)

    try {
      let certUrl = ''
      let certName = ''

      if (oldCertFile) {
        const uploaded = await uploadCertificateFile(oldCertFile, oldStudentForm.ic_number)
        certUrl = uploaded.url
        certName = uploaded.name
      }

      const { error } = await supabase.from('old_students').insert([{
        ...oldStudentForm,
        certificate_url: certUrl || null,
        certificate_name: certName || null
      }])

      if (error) {
        alert('Failed to save alumni record: ' + error.message)
      } else {
        setOldStudentForm({
          full_name: '',
          ic_number: '',
          last_class: '5 Amethyst',
          graduation_year: String(new Date().getFullYear()),
          phone: '',
          email: ''
        })
        setOldCertFile(null)
        setShowAddOldForm(false)
        fetchOldStudents()
      }
    } catch (err: any) {
      alert('Certificate upload failed: ' + err.message)
    } finally {
      setUploadingOldCert(false)
    }
  }

  const handleReplaceOldCertificate = async (oldStu: any, file: File) => {
    setReplacingId(oldStu.id)
    try {
      const uploaded = await uploadCertificateFile(file, oldStu.ic_number)
      const { error } = await supabase
        .from('old_students')
        .update({
          certificate_url: uploaded.url,
          certificate_name: uploaded.name
        })
        .eq('id', oldStu.id)

      if (error) {
        alert('Failed to update certificate: ' + error.message)
      } else {
        fetchOldStudents()
      }
    } catch (err: any) {
      alert('Upload failed: ' + err.message)
    } finally {
      setReplacingId(null)
    }
  }

  const handleDeleteOldStudent = async (oldStu: any) => {
    const confirmed = window.confirm(`Are you sure you want to delete alumni record for "${oldStu.full_name}"?`)
    if (!confirmed) return
    const { error } = await supabase.from('old_students').delete().eq('id', oldStu.id)
    if (error) {
      alert('Delete failed: ' + error.message)
    } else {
      fetchOldStudents()
    }
  }

  const fetchAllAttendanceLogs = async () => {
    const { data } = await supabase
      .from('attendance')
      .select('*')
      .order('attend_date', { ascending: false })
      .order('created_at', { ascending: false })
    if (data) setAllAttendanceLogs(data)
  }

  const fetchAttendanceByDate = async (dateStr: string) => {
    const { data } = await supabase
      .from('attendance')
      .select('*')
      .eq('attend_date', dateStr)

    const list = data || []
    setAttendanceRecords(list)

    const nextDraft: { [studentId: number]: 'Present' | 'Late' | 'Absent' } = {}
    students.forEach(s => {
      const existing = list.find(r => r.student_id === s.id)
      nextDraft[s.id] = (existing?.status as 'Present' | 'Late' | 'Absent') || 'Present'
    })
    setDraftStatusMap(nextDraft)
  }

  const handleSaveClassAttendance = async () => {
    const classStudents = students.filter(
      s => normalizeStudentClass(s.class_name).standardClass === attendanceClass
    )
    if (classStudents.length === 0) {
      alert('No students found in this class to record!')
      return
    }

    setSavingAttendance(true)
    const payload = classStudents.map(s => ({
      student_id: s.id,
      attend_date: selectedDate,
      status: draftStatusMap[s.id] || 'Present'
    }))

    const { error } = await supabase
      .from('attendance')
      .upsert(payload, { onConflict: 'student_id,attend_date' })

    setSavingAttendance(false)
    if (error) {
      alert('Failed to save attendance: ' + error.message)
    } else {
      await Promise.all([
        fetchAttendanceByDate(selectedDate),
        fetchAllAttendanceLogs()
      ])
      alert(`Attendance for ${attendanceClass} on ${selectedDate} saved successfully!`)
    }
  }

  const markAllClassPresent = () => {
    const classStudents = students.filter(
      s => normalizeStudentClass(s.class_name).standardClass === attendanceClass
    )
    const updated = { ...draftStatusMap }
    classStudents.forEach(s => {
      updated[s.id] = 'Present'
    })
    setDraftStatusMap(updated)
  }

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault()
    const { error } = await supabase.from('students').insert([newStudent])
    if (error) {
      alert('Failed to save student: ' + error.message)
    } else {
      setNewStudent({ full_name: '', class_name: '1 Amethyst', religion: '', ic_number: '', email: '', parent_phone: '', address: '', dob: '' })
      fetchStudents()
      setView('list')
    }
  }

  const handleDeleteStudent = async (e: React.MouseEvent, student: any) => {
    e.stopPropagation()
    const confirmed = window.confirm(
      `Are you sure you want to delete student "${student.full_name}" (IC: ${student.ic_number})?\nAll attendance, discipline, and exam records for this student will be permanently removed.`
    )
    if (!confirmed) return

    await Promise.all([
      supabase.from('attendance').delete().eq('student_id', student.id),
      supabase.from('activities').delete().eq('student_id', student.id),
      supabase.from('discipline_records').delete().eq('student_id', student.id),
      supabase.from('exam_marks').delete().eq('student_id', student.id)
    ])

    const { error } = await supabase.from('students').delete().eq('id', student.id)
    if (error) {
      alert('Delete failed: ' + error.message)
    } else {
      if (selectedStudent?.id === student.id) {
        setSelectedStudent(null)
        setView('list')
      }
      fetchStudents()
      fetchAllAttendanceLogs()
    }
  }

  const openStudentProfile = async (student: any) => {
    const info = normalizeStudentClass(student.class_name)
    const defaultForm = ALL_FORMS.includes(info.form) ? info.form : 'Form 1'
    setSelectedStudent(student)
    setSelectedExamFormTab(defaultForm)
    setMarkInput(prev => ({ ...prev, form_level: defaultForm }))
    setView('profile')
    fetchStudentDetails(student.id)
  }

  const fetchStudentDetails = async (studentId: number) => {
    const [recRes, markRes, attRes] = await Promise.all([
      supabase.from('discipline_records').select('*').eq('student_id', studentId),
      supabase.from('exam_marks').select('*').eq('student_id', studentId),
      supabase.from('attendance').select('*').eq('student_id', studentId).order('attend_date', { ascending: false })
    ])
    setRecords(recRes.data || [])
    setMarks(markRes.data || [])
    setStudentAttendanceHistory(attRes.data || [])
  }

  const saveRecord = async () => {
    if (!recInput.kesalahan) return
    await supabase.from('discipline_records').insert([{ ...recInput, student_id: selectedStudent.id }])
    setRecInput({ kesalahan: '', tindakan: '', guru_perekod: '' })
    setShowRecordForm(false)
    fetchStudentDetails(selectedStudent.id)
  }

  const saveMark = async () => {
    if (markInput.score === '') return
    const targetForm = markInput.form_level
    await supabase.from('exam_marks').insert([{
      ...markInput,
      score: Number(markInput.score),
      student_id: selectedStudent.id
    }])
    setSelectedExamFormTab(targetForm)
    setMarkInput({ ...markInput, score: '' })
    setShowMarkForm(false)
    fetchStudentDetails(selectedStudent.id)
  }

  const normalizeStudentClass = (rawClass: string) => {
    const text = (rawClass || '').trim().toLowerCase()
    const formMatch = text.match(/^[1-5]/)
    const formNum = formMatch ? formMatch[0] : ''
    if (!formNum) return { form: 'Other', standardClass: rawClass || 'Unassigned', stream: 'Other' }

    const formLabel = `Form ${formNum}`
    if (text.includes('ame') || text.endsWith('a')) {
      return { form: formLabel, standardClass: `${formNum} Amethyst`, stream: 'Amethyst' }
    }
    if (text.includes('sap') || text.endsWith('s')) {
      return { form: formLabel, standardClass: `${formNum} Sapphire`, stream: 'Sapphire' }
    }
    return { form: formLabel, standardClass: rawClass, stream: 'Other' }
  }

  if (!authChecked) {
    return <div style={styles.ambientBgCenter} />
  }

  // ==================== VIEW 1: FIXED USERNAME & PASSWORD LOGIN SCREEN ====================
  if (!isLoggedIn) {
    return (
      <div style={styles.ambientBgCenter}>
        <div style={styles.glassLoginCard}>
          <img src="/logo.png" alt="SMK Saint Thomas Logo" style={styles.logoImage} />
          <h2 style={{ color: '#ffffff', marginBottom: '4px', fontSize: '21px', letterSpacing: '0.5px' }}>
            SMK SAINT THOMAS
          </h2>
          <p style={{ color: '#9ca3af', fontSize: '13px', marginBottom: '26px' }}>
            STUDENT DATABASE SYSTEM
          </p>
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <input
              type="text"
              placeholder="Username"
              required
              autoComplete="username"
              value={loginUsername}
              onChange={e => setLoginUsername(e.target.value)}
              style={styles.darkGlassInput}
            />
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                required
                autoComplete="current-password"
                value={loginPassword}
                onChange={e => setLoginPassword(e.target.value)}
                style={{ ...styles.darkGlassInput, width: '100%', boxSizing: 'border-box', paddingRight: '58px' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={styles.togglePwdBtn}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            {authError && <p style={{ color: '#fb7185', fontSize: '13px', margin: '2px 0' }}>{authError}</p>}
            <button type="submit" style={styles.neonLimeBtn}>LOGIN</button>
          </form>
        </div>
      </div>
    )
  }

  // ==================== VIEW 2: ADD NEW STUDENT FORM ====================
  if (view === 'add') {
    return (
      <div style={styles.ambientBgCenter}>
        <div style={styles.glassFormContainer}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <button onClick={() => setView('list')} style={styles.pillDarkBtn}>← Back to Dashboard</button>
            <span style={{ color: '#DDF839', fontWeight: 'bold', fontSize: '14px' }}>+ NEW STUDENT</span>
          </div>

          <form onSubmit={handleSaveStudent} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <label style={styles.darkLabel}>FULL NAME</label>
            <input required placeholder="Enter full name" style={styles.darkGlassInput}
              value={newStudent.full_name} onChange={e => setNewStudent({...newStudent, full_name: e.target.value})} />

            <label style={styles.darkLabel}>CLASS (FORM 1 - FORM 5)</label>
            <select
              required
              style={styles.darkGlassSelect}
              value={newStudent.class_name}
              onChange={e => setNewStudent({...newStudent, class_name: e.target.value})}
            >
              {ALL_CLASSES.map(cls => (
                <option key={cls} value={cls} style={{ backgroundColor: '#18181b', color: '#ffffff' }}>{cls}</option>
              ))}
            </select>

            <label style={styles.darkLabel}>RELIGION</label>
            <input placeholder="Enter religion" style={styles.darkGlassInput}
              value={newStudent.religion} onChange={e => setNewStudent({...newStudent, religion: e.target.value})} />

            <label style={styles.darkLabel}>STUDENT IC</label>
            <input required placeholder="Enter Student IC (e.g. 000000000000)" style={styles.darkGlassInput}
              value={newStudent.ic_number} onChange={e => setNewStudent({...newStudent, ic_number: e.target.value})} />

            <label style={styles.darkLabel}>EMAIL ADDRESS</label>
            <input placeholder="Enter email address" style={styles.darkGlassInput}
              value={newStudent.email} onChange={e => setNewStudent({...newStudent, email: e.target.value})} />

            <label style={styles.darkLabel}>PARENT PHONE</label>
            <input placeholder="+60123456789" style={styles.darkGlassInput}
              value={newStudent.parent_phone} onChange={e => setNewStudent({...newStudent, parent_phone: e.target.value})} />

            <label style={styles.darkLabel}>ADDRESS</label>
            <input placeholder="Enter home address" style={styles.darkGlassInput}
              value={newStudent.address} onChange={e => setNewStudent({...newStudent, address: e.target.value})} />

            <label style={styles.darkLabel}>DATE OF BIRTH</label>
            <input type="date" style={{ ...styles.darkGlassInput, colorScheme: 'dark' }}
              value={newStudent.dob} onChange={e => setNewStudent({...newStudent, dob: e.target.value})} />

            <button type="submit" style={{ ...styles.neonLimeBtn, marginTop: '10px' }}>💾 Save Student</button>
          </form>
        </div>
      </div>
    )
  }

  // ==================== VIEW 2B: EDIT STUDENT PROFILE FORM ====================
  if (view === 'edit') {
    return (
      <div style={styles.ambientBgCenter}>
        <div style={styles.glassFormContainer}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <button onClick={() => setView(editReturnView)} style={styles.pillDarkBtn}>
              ← Cancel
            </button>
            <span style={{ color: '#DDF839', fontWeight: 'bold', fontSize: '14px' }}>✎ EDIT STUDENT</span>
          </div>

          <p style={{ margin: '0 0 14px', fontSize: '12px', color: '#9ca3af', backgroundColor: 'rgba(221, 248, 57, 0.08)', padding: '8px 12px', borderRadius: '10px', border: '1px solid rgba(221, 248, 57, 0.25)' }}>
            Note: Updating class or contact info preserves all existing <strong>exam marks, attendance logs, and discipline records</strong>.
          </p>

          <form onSubmit={handleUpdateStudent} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <label style={styles.darkLabel}>FULL NAME</label>
            <input
              required
              placeholder="Enter full name"
              style={styles.darkGlassInput}
              value={editStudentForm.full_name}
              onChange={e => setEditStudentForm({ ...editStudentForm, full_name: e.target.value })}
            />

            <label style={styles.darkLabel}>CLASS (FORM 1 - FORM 5)</label>
            <select
              required
              style={styles.darkGlassSelect}
              value={editStudentForm.class_name}
              onChange={e => setEditStudentForm({ ...editStudentForm, class_name: e.target.value })}
            >
              {ALL_CLASSES.map(cls => (
                <option key={cls} value={cls} style={{ backgroundColor: '#18181b', color: '#ffffff' }}>{cls}</option>
              ))}
            </select>

            <label style={styles.darkLabel}>PARENT PHONE</label>
            <input
              placeholder="+60123456789"
              style={styles.darkGlassInput}
              value={editStudentForm.parent_phone}
              onChange={e => setEditStudentForm({ ...editStudentForm, parent_phone: e.target.value })}
            />

            <label style={styles.darkLabel}>EMAIL ADDRESS</label>
            <input
              placeholder="Enter email address"
              style={styles.darkGlassInput}
              value={editStudentForm.email}
              onChange={e => setEditStudentForm({ ...editStudentForm, email: e.target.value })}
            />

            <label style={styles.darkLabel}>ADDRESS</label>
            <input
              placeholder="Enter home address"
              style={styles.darkGlassInput}
              value={editStudentForm.address}
              onChange={e => setEditStudentForm({ ...editStudentForm, address: e.target.value })}
            />

            <label style={styles.darkLabel}>STUDENT IC</label>
            <input
              required
              placeholder="Enter Student IC (e.g. 000000000000)"
              style={styles.darkGlassInput}
              value={editStudentForm.ic_number}
              onChange={e => setEditStudentForm({ ...editStudentForm, ic_number: e.target.value })}
            />

            <label style={styles.darkLabel}>RELIGION</label>
            <input
              placeholder="Enter religion"
              style={styles.darkGlassInput}
              value={editStudentForm.religion}
              onChange={e => setEditStudentForm({ ...editStudentForm, religion: e.target.value })}
            />

            <label style={styles.darkLabel}>DATE OF BIRTH</label>
            <input
              type="date"
              style={{ ...styles.darkGlassInput, colorScheme: 'dark' }}
              value={editStudentForm.dob}
              onChange={e => setEditStudentForm({ ...editStudentForm, dob: e.target.value })}
            />

            <button type="submit" disabled={updatingStudent} style={{ ...styles.neonLimeBtn, marginTop: '10px' }}>
              {updatingStudent ? 'Saving Changes...' : '💾 Save Changes'}
            </button>
          </form>
        </div>
      </div>
    )
  }

  // ==================== VIEW 3: STUDENT PROFILE & DETAILS ====================
  if (view === 'profile' && selectedStudent) {
    const marksForSelectedForm = marks.filter(m => {
      const formVal = (m.form_level || 'Form 1').trim()
      return formVal === selectedExamFormTab
    })

    const chartData = ALL_SUBJECTS.map(subj => {
      const mid = marksForSelectedForm.find(m => m.subject === subj.code && m.exam_type === 'Mid-Year')
      const fin = marksForSelectedForm.find(m => m.subject === subj.code && m.exam_type === 'Final Exam')
      return {
        subject: subj.code,
        fullName: subj.label,
        'Mid Year': mid ? mid.score : 0,
        'Final Exam': fin ? fin.score : 0
      }
    })

    const info = normalizeStudentClass(selectedStudent.class_name)
    const presentCount = studentAttendanceHistory.filter(a => a.status === 'Present').length
    const lateCount = studentAttendanceHistory.filter(a => a.status === 'Late').length
    const absentCount = studentAttendanceHistory.filter(a => a.status === 'Absent').length

    return (
      <div style={styles.ambientBgPage}>
        <div style={{ maxWidth: '1040px', margin: '0 auto', padding: '24px 16px 60px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={styles.glassPanel}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <div style={{ display: 'flex', gap: '10px', marginBottom: '12px', flexWrap: 'wrap' }}>
                  <button onClick={() => setView('list')} style={styles.pillDarkBtn}>
                    ← Back to Dashboard
                  </button>
                  <button onClick={(e) => openEditStudent(e, selectedStudent, 'profile')} style={styles.editPillBtn}>
                    ✎ Edit Student
                  </button>
                  <button onClick={(e) => handleDeleteStudent(e, selectedStudent)} style={styles.deletePillBtn}>
                    🗑 Delete Student
                  </button>
                </div>
                <h1 style={{ margin: 0, fontSize: '26px', color: '#ffffff' }}>{selectedStudent.full_name}</h1>
                <p style={{ margin: '6px 0 0', color: '#DDF839', fontSize: '14px', fontWeight: 500 }}>
                  IC: {selectedStudent.ic_number} • {info.form} ({info.standardClass})
                </p>
              </div>
              <img src="/logo.png" alt="Logo" style={{ width: '58px', height: '58px', borderRadius: '50%', background: 'white', padding: '2px' }} />
            </div>
          </div>

          <div style={styles.glassPanel}>
            <h2 style={{ color: '#DDF839', marginTop: 0, fontSize: '17px', letterSpacing: '0.5px' }}>STUDENT PROFILE & ATTENDANCE RECORD</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px', color: '#e5e7eb', fontSize: '14px' }}>
              <p style={{ margin: '4px 0' }}><strong style={{ color: '#9ca3af' }}>Form & Class:</strong> {info.form} ({info.standardClass})</p>
              <p style={{ margin: '4px 0' }}><strong style={{ color: '#9ca3af' }}>Religion:</strong> {selectedStudent.religion || '-'}</p>
              <p style={{ margin: '4px 0' }}><strong style={{ color: '#9ca3af' }}>Email:</strong> {selectedStudent.email || '-'}</p>
              <p style={{ margin: '4px 0' }}><strong style={{ color: '#9ca3af' }}>Parent Phone:</strong> {selectedStudent.parent_phone || '-'}</p>
              <p style={{ margin: '4px 0' }}><strong style={{ color: '#9ca3af' }}>Address:</strong> {selectedStudent.address || '-'}</p>
              <p style={{ margin: '4px 0' }}><strong style={{ color: '#9ca3af' }}>Date of Birth:</strong> {selectedStudent.dob || '-'}</p>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '14px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
              <span style={styles.statusPillLime}>Present: {presentCount} days</span>
              <span style={styles.statusPillOrange}>Late: {lateCount} times</span>
              <span style={styles.deletePillBtn}>Absent: {absentCount} days</span>
            </div>

            {studentAttendanceHistory.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
                {studentAttendanceHistory.map(rec => (
                  <span
                    key={rec.id}
                    style={
                      rec.status === 'Present'
                        ? styles.statusPillLime
                        : rec.status === 'Late'
                        ? styles.statusPillOrange
                        : styles.deletePillBtn
                    }
                  >
                    {rec.attend_date} • {rec.status}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div style={styles.glassPanel}>
            <div style={styles.sectionHeader}>
              <h3 style={{ margin: 0, color: '#ffffff', fontSize: '16px' }}>Discipline Records (Rekod Disiplin)</h3>
              <button onClick={() => setShowRecordForm(!showRecordForm)} style={styles.neonLimeBtnSmall}>+ Add Record</button>
            </div>
            {showRecordForm && (
              <div style={styles.darkInlineForm}>
                <input placeholder="Enter Offence / Misconduct" style={styles.darkGlassInput}
                  value={recInput.kesalahan} onChange={e => setRecInput({...recInput, kesalahan: e.target.value})} />
                <input placeholder="Action Taken (e.g. Warning)" style={styles.darkGlassInput}
                  value={recInput.tindakan} onChange={e => setRecInput({...recInput, tindakan: e.target.value})} />
                <input placeholder="Recording Teacher Name" style={styles.darkGlassInput}
                  value={recInput.guru_perekod} onChange={e => setRecInput({...recInput, guru_perekod: e.target.value})} />
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={saveRecord} style={styles.neonLimeBtnSmall}>Save</button>
                  <button onClick={() => setShowRecordForm(false)} style={styles.pillDarkBtn}>Cancel</button>
                </div>
              </div>
            )}
            {records.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#9ca3af', fontSize: '14px' }}>No discipline records found.</p>
            ) : (
              <ul style={{ color: '#e5e7eb', paddingLeft: '20px' }}>
                {records.map(r => (
                  <li key={r.id} style={{ marginBottom: '6px' }}><strong style={{ color: '#fb7185' }}>{r.kesalahan}</strong> | Action: {r.tindakan} (Teacher: {r.guru_perekod})</li>
                ))}
              </ul>
            )}
          </div>

          <div style={styles.glassPanel}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <h3 style={{ margin: 0, color: '#ffffff', fontSize: '16px' }}>Exam Performance</h3>

                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {ALL_FORMS.map(formName => {
                    const isSelected = selectedExamFormTab === formName
                    const hasRecords = marks.some(m => (m.form_level || 'Form 1').trim() === formName)
                    return (
                      <button
                        key={formName}
                        type="button"
                        onClick={() => {
                          setSelectedExamFormTab(formName)
                          setMarkInput(prev => ({ ...prev, form_level: formName }))
                        }}
                        style={isSelected ? styles.pillActiveLime : styles.pillDarkBtn}
                      >
                        {formName}{hasRecords && !isSelected ? ' •' : ''}
                      </button>
                    )
                  })}
                </div>
              </div>

              <button
                onClick={() => {
                  setMarkInput(prev => ({ ...prev, form_level: selectedExamFormTab }))
                  setShowMarkForm(!showMarkForm)
                }}
                style={styles.neonLimeBtnSmall}
              >
                + Add Exam Mark
              </button>
            </div>

            <p style={{ margin: '0 0 10px', fontSize: '12px', color: '#9ca3af' }}>
              Showing: <strong style={{ color: '#DDF839' }}>{selectedExamFormTab}</strong> results ({marksForSelectedForm.length} recorded scores — click a Form tab above to switch grade)
            </p>

            {showMarkForm && (
              <div style={styles.darkInlineForm}>
                <select style={styles.darkGlassSelect} value={markInput.form_level} onChange={e => setMarkInput({...markInput, form_level: e.target.value})}>
                  <option value="Form 1" style={{ background: '#18181b' }}>Form 1</option>
                  <option value="Form 2" style={{ background: '#18181b' }}>Form 2</option>
                  <option value="Form 3" style={{ background: '#18181b' }}>Form 3</option>
                  <option value="Form 4" style={{ background: '#18181b' }}>Form 4</option>
                  <option value="Form 5" style={{ background: '#18181b' }}>Form 5</option>
                </select>
                <select style={styles.darkGlassSelect} value={markInput.subject} onChange={e => setMarkInput({...markInput, subject: e.target.value})}>
                  {ALL_SUBJECTS.map(subj => (
                    <option key={subj.code} value={subj.code} style={{ background: '#18181b' }}>
                      {subj.label} ({subj.code})
                    </option>
                  ))}
                </select>
                <select style={styles.darkGlassSelect} value={markInput.exam_type} onChange={e => setMarkInput({...markInput, exam_type: e.target.value})}>
                  <option value="Mid-Year" style={{ background: '#18181b' }}>Mid-Year</option>
                  <option value="Final Exam" style={{ background: '#18181b' }}>Final Exam</option>
                </select>
                <input type="number" min="0" max="100" placeholder="Enter Score (0-100)" style={styles.darkGlassInput}
                  value={markInput.score} onChange={e => setMarkInput({...markInput, score: e.target.value})} />
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={saveMark} style={styles.neonLimeBtnSmall}>Save</button>
                  <button onClick={() => setShowMarkForm(false)} style={styles.pillDarkBtn}>Cancel</button>
                </div>
              </div>
            )}

            <div style={{ width: '100%', height: 330, marginTop: '12px', overflowX: 'auto' }}>
              <div style={{ minWidth: '820px', height: '100%' }}>
                <ResponsiveContainer>
                  <BarChart data={chartData} margin={{ top: 10, right: 16, left: -16, bottom: 24 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis
                      dataKey="subject"
                      interval={0}
                      angle={-25}
                      textAnchor="end"
                      tick={{ fill: '#d1d5db', fontSize: 11 }}
                    />
                    <YAxis domain={[0, 100]} tick={{ fill: '#d1d5db', fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#18181b', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '10px', color: '#fff' }}
                    />
                    <Legend wrapperStyle={{ color: '#e5e7eb', paddingTop: '8px' }} />
                    <Bar dataKey="Mid Year" fill="#DDF839" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Final Exam" fill="#a855f7" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ==================== VIEW 4: MAIN DASHBOARD ====================
  const formStats = ['Form 1', 'Form 2', 'Form 3', 'Form 4', 'Form 5'].map(formName => {
    const inForm = students.filter(s => normalizeStudentClass(s.class_name).form === formName)
    const amethystCount = inForm.filter(s => normalizeStudentClass(s.class_name).stream === 'Amethyst').length
    const sapphireCount = inForm.filter(s => normalizeStudentClass(s.class_name).stream === 'Sapphire').length
    return {
      name: formName,
      total: inForm.length,
      Amethyst: amethystCount,
      Sapphire: sapphireCount,
      color: FORM_COLORS[formName]
    }
  })

  const classStats = ALL_CLASSES.map(cls => {
    const count = students.filter(s => normalizeStudentClass(s.class_name).standardClass === cls).length
    const isAmethyst = cls.includes('Amethyst')
    return {
      name: cls,
      shortName: cls.replace('Amethyst', 'Ame').replace('Sapphire', 'Sap'),
      count,
      fill: isAmethyst ? '#a855f7' : '#fb7185'
    }
  })

  const filteredStudents = students.filter(s => {
    const info = normalizeStudentClass(s.class_name)
    const matchesSearch =
      s.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.ic_number?.includes(searchQuery) ||
      info.standardClass.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesForm = selectedFormFilter === 'ALL' || info.form === selectedFormFilter
    const matchesClass = selectedClassFilter === 'ALL' || info.standardClass === selectedClassFilter
    return matchesSearch && matchesForm && matchesClass
  })

  const formAttendanceStats = ['Form 1', 'Form 2', 'Form 3', 'Form 4', 'Form 5'].map(formName => {
    const inForm = students.filter(s => normalizeStudentClass(s.class_name).form === formName)
    let present = 0
    let late = 0
    let absent = 0
    inForm.forEach(s => {
      const rec = attendanceRecords.find(r => r.student_id === s.id)
      if (rec?.status === 'Present') present++
      else if (rec?.status === 'Late') late++
      else if (rec?.status === 'Absent') absent++
    })
    return {
      name: formName,
      totalStudents: inForm.length,
      Present: present,
      Late: late,
      Absent: absent,
      color: FORM_COLORS[formName]
    }
  })

  const classAttendanceStats = ALL_CLASSES.map(cls => {
    const inClass = students.filter(s => normalizeStudentClass(s.class_name).standardClass === cls)
    let present = 0
    let recorded = 0
    inClass.forEach(s => {
      const rec = attendanceRecords.find(r => r.student_id === s.id)
      if (rec) {
        recorded++
        if (rec.status === 'Present' || rec.status === 'Late') present++
      }
    })
    const rate = inClass.length > 0 ? Math.round((present / inClass.length) * 100) : 0
    return {
      name: cls,
      total: inClass.length,
      present,
      recorded,
      rate
    }
  })

  const totalPresentToday = attendanceRecords.filter(r => r.status === 'Present').length
  const totalLateToday = attendanceRecords.filter(r => r.status === 'Late').length
  const totalAbsentToday = attendanceRecords.filter(r => r.status === 'Absent').length

  const currentClassRoster = students.filter(s => {
    const matchesClass = normalizeStudentClass(s.class_name).standardClass === attendanceClass
    const matchesSearch =
      !searchQuery ||
      s.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.ic_number?.includes(searchQuery)
    return matchesClass && matchesSearch
  })

  const enrichedHistoryLogs = allAttendanceLogs
    .map(log => {
      const stu = students.find(s => s.id === log.student_id)
      if (!stu) return null
      const info = normalizeStudentClass(stu.class_name)
      return {
        ...log,
        studentName: stu.full_name,
        studentIc: stu.ic_number,
        form: info.form,
        standardClass: info.standardClass
      }
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .filter(item => {
      const matchesStatus = historyStatusFilter === 'ALL' || item.status === historyStatusFilter
      const matchesStudent = historyStudentFilter === 'ALL' || item.student_id === historyStudentFilter
      const matchesSearch =
        !searchQuery ||
        item.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.studentIc?.includes(searchQuery) ||
        item.standardClass.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.attend_date.includes(searchQuery)
      return matchesStatus && matchesStudent && matchesSearch
    })

  const selectedHistoryStudentObj =
    historyStudentFilter !== 'ALL' ? students.find(s => s.id === historyStudentFilter) : null
  const selectedStudentLogs =
    historyStudentFilter !== 'ALL'
      ? enrichedHistoryLogs.filter(l => l.student_id === historyStudentFilter)
      : []

  const filteredOldStudents = oldStudents.filter(o => {
    if (!searchQuery) return true
    const q = searchQuery.toLowerCase()
    return (
      o.full_name?.toLowerCase().includes(q) ||
      o.ic_number?.includes(q) ||
      o.graduation_year?.includes(q) ||
      o.last_class?.toLowerCase().includes(q)
    )
  })

  return (
    <div style={styles.ambientBgPage}>
      <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '20px 18px 48px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

        <div style={styles.topGlassHeader}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <img src="/logo.png" alt="SMK Saint Thomas Logo" style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'white', padding: '2px' }} />
              <span style={{ fontSize: '17px', fontWeight: 'bold', color: '#ffffff', letterSpacing: '0.5px' }}>
                SMK SAINT THOMAS
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <button
                onClick={() => {
                  setActiveTab('dashboard')
                  setSelectedFormFilter('ALL')
                  setSelectedClassFilter('ALL')
                }}
                style={activeTab === 'dashboard' ? styles.pillActiveLime : styles.pillDarkBtn}
              >
                ⌂ Dashboard
              </button>
              <button
                onClick={() => setActiveTab('attendance')}
                style={activeTab === 'attendance' ? styles.pillActiveLime : styles.pillDarkBtn}
              >
                ✓ Attendance
              </button>
              <button
                onClick={() => setActiveTab('old_students')}
                style={activeTab === 'old_students' ? styles.pillActiveLime : styles.pillDarkBtn}
              >
                🎓 Alumni Archive
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <div style={styles.headerSearchBox}>
              <span style={{ color: '#9ca3af', fontSize: '13px' }}>🔍</span>
              <input
                placeholder="Search students, IC, class..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={styles.headerSearchInput}
              />
            </div>

            <button
              onClick={() => setView('add')}
              title="Add New Student"
              style={styles.circleLimeBtn}
            >
              +
            </button>

            <button onClick={handleLogout} style={styles.pillDarkBtn}>
              Logout
            </button>
          </div>
        </div>

        {activeTab === 'dashboard' && (
          <>
            <div style={styles.glassHeroCard}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '21px', fontWeight: 700, color: '#ffffff' }}>
                    Form 1 – Form 5 Enrollment & Stream Distribution
                  </h2>
                  <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#9ca3af' }}>
                    School-wide enrollment overview (Amethyst vs Sapphire streams — click any Form card to filter)
                  </p>
                </div>
                <div style={styles.glassTotalBadge}>
                  Total Enrolled: <strong style={{ color: '#DDF839' }}>{students.length}</strong> students
                </div>
              </div>

              <div style={styles.largeFormGrid}>
                <div style={{ width: '100%', height: 310 }}>
                  <ResponsiveContainer>
                    <BarChart data={formStats} margin={{ top: 10, right: 16, left: -12, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255, 255, 255, 0.08)" />
                      <XAxis dataKey="name" tick={{ fontSize: 13, fontWeight: 'bold', fill: '#e5e7eb' }} axisLine={false} tickLine={false} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#18181b', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px', color: '#ffffff' }}
                      />
                      <Legend wrapperStyle={{ fontSize: '13px', color: '#e5e7eb' }} />
                      <Bar dataKey="Amethyst" fill="#a855f7" name="Amethyst Class" radius={[8, 8, 8, 8]} barSize={28} />
                      <Bar dataKey="Sapphire" fill="#fb7185" name="Sapphire Class" radius={[8, 8, 8, 8]} barSize={28} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', justifyContent: 'center' }}>
                  {formStats.map(f => {
                    const isSelected = selectedFormFilter === f.name
                    const pct = students.length > 0 ? ((f.total / students.length) * 100).toFixed(1) : '0.0'
                    return (
                      <div
                        key={f.name}
                        onClick={() => {
                          setSelectedClassFilter('ALL')
                          setSelectedFormFilter(isSelected ? 'ALL' : f.name)
                        }}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '12px 16px',
                          borderRadius: '14px',
                          backgroundColor: isSelected ? 'rgba(221, 248, 57, 0.14)' : 'rgba(255, 255, 255, 0.04)',
                          backdropFilter: 'blur(12px)',
                          border: isSelected ? '1px solid #DDF839' : '1px solid rgba(255, 255, 255, 0.09)',
                          color: '#ffffff',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: f.color }} />
                          <div>
                            <div style={{ fontWeight: 'bold', fontSize: '14px', color: '#ffffff' }}>{f.name}</div>
                            <div style={{ fontSize: '11px', color: '#9ca3af' }}>
                              Amethyst: {f.Amethyst} • Sapphire: {f.Sapphire}
                            </div>
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '17px', fontWeight: 'bold', color: '#DDF839' }}>{f.total}</div>
                          <div style={{ fontSize: '11px', color: '#9ca3af' }}>{pct}%</div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            <div style={styles.secondarySplit}>
              <div style={styles.glassPanel}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <h3 style={{ margin: 0, fontSize: '16px', color: '#ffffff' }}>
                    Class Breakdown (1 Ame – 5 Sap)
                  </h3>
                  <span style={{ fontSize: '11px', color: '#DDF839' }}>Click to filter</span>
                </div>

                <div style={{ width: '100%', height: 165 }}>
                  <ResponsiveContainer>
                    <BarChart data={classStats} margin={{ top: 8, right: 6, left: -24, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.08)" />
                      <XAxis dataKey="shortName" tick={{ fontSize: 10, fill: '#9ca3af' }} interval={0} axisLine={false} tickLine={false} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#18181b', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '10px', color: '#fff', fontSize: '12px' }}
                        formatter={(value: any) => [`${value} students`, 'Class Size']}
                      />
                      <Bar dataKey="count" radius={[5, 5, 5, 5]} barSize={18}>
                        {classStats.map((entry, idx) => (
                          <Cell key={idx} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', marginTop: '12px' }}>
                  {classStats.map(cls => {
                    const isSelected = selectedClassFilter === cls.name
                    return (
                      <div
                        key={cls.name}
                        onClick={() => {
                          setSelectedFormFilter('ALL')
                          setSelectedClassFilter(isSelected ? 'ALL' : cls.name)
                        }}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '8px 12px',
                          borderRadius: '10px',
                          fontSize: '12px',
                          border: isSelected ? '1px solid #DDF839' : '1px solid rgba(255,255,255,0.08)',
                          backgroundColor: isSelected ? 'rgba(221, 248, 57, 0.14)' : 'rgba(255, 255, 255, 0.04)',
                          cursor: 'pointer'
                        }}
                      >
                        <span style={{ display: 'flex', alignItems: 'center', gap: '7px', color: '#e5e7eb', fontWeight: 500 }}>
                          <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: cls.fill }} />
                          {cls.name}
                        </span>
                        <strong style={{ color: isSelected ? '#DDF839' : '#ffffff' }}>{cls.count}</strong>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div style={styles.glassPanel}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
                  <h3 style={{ margin: 0, fontSize: '17px', color: '#ffffff' }}>
                    Current Student Directory <span style={{ color: '#9ca3af', fontWeight: 'normal', fontSize: '14px' }}>({filteredStudents.length})</span>
                  </h3>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {selectedFormFilter !== 'ALL' && (
                      <button onClick={() => setSelectedFormFilter('ALL')} style={styles.neonFilterBadge}>
                        {selectedFormFilter} ✕
                      </button>
                    )}
                    {selectedClassFilter !== 'ALL' && (
                      <button onClick={() => setSelectedClassFilter('ALL')} style={styles.neonFilterBadge}>
                        {selectedClassFilter} ✕
                      </button>
                    )}
                  </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table style={styles.studentTable}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left' }}>
                        <th style={styles.th}>Name & IC Number</th>
                        <th style={styles.th}>Form</th>
                        <th style={styles.th}>Class</th>
                        <th style={styles.th}>Status</th>
                        <th style={{ ...styles.th, textAlign: 'right' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredStudents.length === 0 ? (
                        <tr>
                          <td colSpan={5} style={{ padding: '28px', textAlign: 'center', color: '#9ca3af' }}>
                            No matching student records found. Click the <strong style={{ color: '#DDF839' }}>+</strong> button at the top right to enroll a student.
                          </td>
                        </tr>
                      ) : (
                        filteredStudents.map(student => {
                          const info = normalizeStudentClass(student.class_name)
                          return (
                            <tr
                              key={student.id}
                              onClick={() => openStudentProfile(student)}
                              style={{
                                cursor: 'pointer',
                                borderBottom: '1px solid rgba(255,255,255,0.06)',
                                transition: 'background 0.15s ease'
                              }}
                            >
                              <td style={styles.td}>
                                <div style={{ fontWeight: 600, color: '#ffffff', fontSize: '14px' }}>{student.full_name}</div>
                                <div style={{ fontSize: '11px', color: '#DDF839', marginTop: '2px' }}>IC: {student.ic_number}</div>
                              </td>
                              <td style={{ ...styles.td, color: '#d1d5db' }}>{info.form}</td>
                              <td style={{ ...styles.td, color: '#d1d5db' }}>{info.standardClass}</td>
                              <td style={styles.td}>
                                <span style={styles.statusPillLime}>Active</span>
                              </td>
                              <td style={{ ...styles.td, textAlign: 'right' }}>
                                <div style={{ display: 'inline-flex', gap: '8px', alignItems: 'center' }}>
                                  <button
                                    type="button"
                                    onClick={(e) => openEditStudent(e, student, 'list')}
                                    style={styles.editPillBtn}
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => handleDeleteStudent(e, student)}
                                    style={styles.deletePillBtn}
                                  >
                                    Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          )
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'attendance' && (
          <>
            <div style={styles.glassHeroCard}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', marginBottom: '18px' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '21px', fontWeight: 700, color: '#ffffff' }}>
                    Daily School Attendance Overview (Form 1 – Form 5)
                  </h2>
                  <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#9ca3af' }}>
                    Select a school date to inspect attendance across forms and mark daily class rosters below
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'rgba(255,255,255,0.07)', padding: '6px 14px', borderRadius: '999px', border: '1px solid rgba(255,255,255,0.14)' }}>
                    <span style={{ fontSize: '12px', color: '#DDF839', fontWeight: 'bold' }}>📅 Date:</span>
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={e => setSelectedDate(e.target.value)}
                      style={{ background: 'none', border: 'none', color: '#ffffff', fontSize: '13px', outline: 'none', colorScheme: 'dark', cursor: 'pointer' }}
                    />
                  </div>
                  <span style={styles.statusPillLime}>Present: {totalPresentToday}</span>
                  <span style={styles.statusPillOrange}>Late: {totalLateToday}</span>
                  <span style={styles.deletePillBtn}>Absent: {totalAbsentToday}</span>
                </div>
              </div>

              <div style={styles.largeFormGrid}>
                <div style={{ width: '100%', height: 300 }}>
                  <ResponsiveContainer>
                    <BarChart data={formAttendanceStats} margin={{ top: 10, right: 16, left: -12, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255, 255, 255, 0.08)" />
                      <XAxis dataKey="name" tick={{ fontSize: 13, fontWeight: 'bold', fill: '#e5e7eb' }} axisLine={false} tickLine={false} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#18181b', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px', color: '#ffffff' }}
                      />
                      <Legend wrapperStyle={{ fontSize: '13px', color: '#e5e7eb' }} />
                      <Bar dataKey="Present" fill="#DDF839" name="Present" radius={[6, 6, 0, 0]} barSize={20} />
                      <Bar dataKey="Late" fill="#fb923c" name="Late" radius={[6, 6, 0, 0]} barSize={20} />
                      <Bar dataKey="Absent" fill="#fb7185" name="Absent" radius={[6, 6, 0, 0]} barSize={20} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', justifyContent: 'center' }}>
                  {formAttendanceStats.map(f => {
                    const attended = f.Present + f.Late
                    const rate = f.totalStudents > 0 ? ((attended / f.totalStudents) * 100).toFixed(1) : '0.0'
                    return (
                      <div
                        key={f.name}
                        onClick={() => setAttendanceClass(`${f.name.replace('Form ', '')} Amethyst`)}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '11px 16px',
                          borderRadius: '14px',
                          backgroundColor: 'rgba(255, 255, 255, 0.04)',
                          border: '1px solid rgba(255, 255, 255, 0.09)',
                          cursor: 'pointer'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: f.color }} />
                          <div>
                            <div style={{ fontWeight: 'bold', fontSize: '14px', color: '#ffffff' }}>{f.name}</div>
                            <div style={{ fontSize: '11px', color: '#9ca3af' }}>
                              Present: {f.Present} • Late: {f.Late} • Absent: {f.Absent}
                            </div>
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#DDF839' }}>
                            {attended} / {f.totalStudents}
                          </div>
                          <div style={{ fontSize: '11px', color: '#9ca3af' }}>Rate {rate}%</div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            <div style={styles.secondarySplit}>
              <div style={styles.glassPanel}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <h3 style={{ margin: 0, fontSize: '16px', color: '#ffffff' }}>
                    Select Class to Record
                  </h3>
                  <span style={{ fontSize: '11px', color: '#DDF839' }}>Click a class</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '9px' }}>
                  {classAttendanceStats.map(cls => {
                    const isSelected = attendanceClass === cls.name
                    return (
                      <div
                        key={cls.name}
                        onClick={() => setAttendanceClass(cls.name)}
                        style={{
                          padding: '10px 12px',
                          borderRadius: '12px',
                          border: isSelected ? '1px solid #DDF839' : '1px solid rgba(255,255,255,0.08)',
                          backgroundColor: isSelected ? 'rgba(221, 248, 57, 0.14)' : 'rgba(255, 255, 255, 0.04)',
                          cursor: 'pointer'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                          <strong style={{ fontSize: '13px', color: isSelected ? '#DDF839' : '#ffffff' }}>
                            {cls.name}
                          </strong>
                          <span style={{ fontSize: '11px', color: '#9ca3af' }}>{cls.rate}%</span>
                        </div>
                        <div style={{ fontSize: '11px', color: '#9ca3af' }}>
                          Present {cls.present} / {cls.total} {cls.recorded > 0 ? '✓ Recorded' : '• Pending'}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div style={styles.glassPanel}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '17px', color: '#ffffff' }}>
                      {attendanceClass} — Attendance Roster
                    </h3>
                    <p style={{ margin: '3px 0 0', fontSize: '12px', color: '#9ca3af' }}>
                      Date: {selectedDate} • {currentClassRoster.length} students
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button type="button" onClick={markAllClassPresent} style={styles.pillDarkBtn}>
                      ✓ Mark All Present
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveClassAttendance}
                      disabled={savingAttendance}
                      style={styles.neonLimeBtnSmall}
                    >
                      {savingAttendance ? 'Saving...' : '💾 Save Attendance'}
                    </button>
                  </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table style={styles.studentTable}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left' }}>
                        <th style={styles.th}>Student Name & IC</th>
                        <th style={{ ...styles.th, textAlign: 'right' }}>Status ({selectedDate})</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentClassRoster.length === 0 ? (
                        <tr>
                          <td colSpan={2} style={{ padding: '28px', textAlign: 'center', color: '#9ca3af' }}>
                            No students enrolled in {attendanceClass}. Click <strong style={{ color: '#DDF839' }}>+</strong> at the top right to add students.
                          </td>
                        </tr>
                      ) : (
                        currentClassRoster.map(student => {
                          const currentStatus = draftStatusMap[student.id] || 'Present'
                          return (
                            <tr key={student.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                              <td style={styles.td}>
                                <div style={{ fontWeight: 600, color: '#ffffff', fontSize: '14px' }}>{student.full_name}</div>
                                <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '2px' }}>IC: {student.ic_number}</div>
                              </td>
                              <td style={{ ...styles.td, textAlign: 'right' }}>
                                <div style={{ display: 'inline-flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                                  {(['Present', 'Late', 'Absent'] as const).map(st => {
                                    const active = currentStatus === st
                                    let activeStyle: React.CSSProperties = styles.pillDarkBtn
                                    if (active && st === 'Present') activeStyle = styles.statusBtnPresentActive
                                    if (active && st === 'Late') activeStyle = styles.statusBtnLateActive
                                    if (active && st === 'Absent') activeStyle = styles.statusBtnAbsentActive
                                    return (
                                      <button
                                        key={st}
                                        type="button"
                                        onClick={() => setDraftStatusMap(prev => ({ ...prev, [student.id]: st }))}
                                        style={activeStyle}
                                      >
                                        {st}
                                      </button>
                                    )
                                  })}
                                </div>
                              </td>
                            </tr>
                          )
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div style={styles.glassPanel}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '17px', color: '#ffffff' }}>
                    Student Attendance History Log
                  </h3>
                  <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#9ca3af' }}>
                    Click any student row to inspect all dates they were Present, Late, or Absent
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                  {historyStudentFilter !== 'ALL' && selectedHistoryStudentObj && (
                    <button
                      type="button"
                      onClick={() => setHistoryStudentFilter('ALL')}
                      style={styles.neonFilterBadge}
                    >
                      Student: {selectedHistoryStudentObj.full_name} ✕
                    </button>
                  )}

                  {(['ALL', 'Present', 'Late', 'Absent'] as const).map(st => {
                    const isActive = historyStatusFilter === st
                    const labelMap = {
                      ALL: `All (${allAttendanceLogs.length})`,
                      Present: 'Present',
                      Late: 'Late',
                      Absent: 'Absent'
                    }
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setHistoryStatusFilter(st)}
                        style={isActive ? styles.pillActiveLime : styles.pillDarkBtn}
                      >
                        {labelMap[st]}
                      </button>
                    )
                  })}
                </div>
              </div>

              {selectedHistoryStudentObj && (
                <div style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(221, 248, 57, 0.35)', borderRadius: '14px', padding: '14px 16px', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                    <div>
                      <strong style={{ color: '#DDF839', fontSize: '15px' }}>
                        {selectedHistoryStudentObj.full_name}
                      </strong>
                      <span style={{ color: '#9ca3af', fontSize: '12px', marginLeft: '10px' }}>
                        IC: {selectedHistoryStudentObj.ic_number} • {normalizeStudentClass(selectedHistoryStudentObj.class_name).standardClass}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <span style={styles.statusPillLime}>
                        Present: {allAttendanceLogs.filter(l => l.student_id === selectedHistoryStudentObj.id && l.status === 'Present').length} days
                      </span>
                      <span style={styles.statusPillOrange}>
                        Late: {allAttendanceLogs.filter(l => l.student_id === selectedHistoryStudentObj.id && l.status === 'Late').length} times
                      </span>
                      <span style={styles.deletePillBtn}>
                        Absent: {allAttendanceLogs.filter(l => l.student_id === selectedHistoryStudentObj.id && l.status === 'Absent').length} days
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {selectedStudentLogs.map(log => (
                      <span
                        key={log.id}
                        style={
                          log.status === 'Present'
                            ? styles.statusPillLime
                            : log.status === 'Late'
                            ? styles.statusPillOrange
                            : styles.deletePillBtn
                        }
                      >
                        📅 {log.attend_date} — {log.status}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ overflowX: 'auto' }}>
                <table style={styles.studentTable}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left' }}>
                      <th style={styles.th}>Date</th>
                      <th style={styles.th}>Student Name & IC</th>
                      <th style={styles.th}>Form</th>
                      <th style={styles.th}>Class</th>
                      <th style={{ ...styles.th, textAlign: 'right' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {enrichedHistoryLogs.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ padding: '26px', textAlign: 'center', color: '#9ca3af' }}>
                          No attendance logs found. Select a class above and click <strong style={{ color: '#DDF839' }}>Save Attendance</strong>.
                        </td>
                      </tr>
                    ) : (
                      enrichedHistoryLogs.map(log => (
                        <tr
                          key={log.id}
                          onClick={() =>
                            setHistoryStudentFilter(prev => (prev === log.student_id ? 'ALL' : log.student_id))
                          }
                          style={{
                            cursor: 'pointer',
                            borderBottom: '1px solid rgba(255,255,255,0.06)',
                            backgroundColor:
                              historyStudentFilter === log.student_id ? 'rgba(221, 248, 57, 0.08)' : 'transparent'
                          }}
                        >
                          <td style={{ ...styles.td, color: '#ffffff', fontWeight: 600 }}>
                            📅 {log.attend_date}
                          </td>
                          <td style={styles.td}>
                            <div style={{ fontWeight: 600, color: '#ffffff', fontSize: '14px' }}>{log.studentName}</div>
                            <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '2px' }}>IC: {log.studentIc}</div>
                          </td>
                          <td style={{ ...styles.td, color: '#d1d5db' }}>{log.form}</td>
                          <td style={{ ...styles.td, color: '#d1d5db' }}>{log.standardClass}</td>
                          <td style={{ ...styles.td, textAlign: 'right' }}>
                            {log.status === 'Present' && (
                              <span style={styles.statusPillLime}>✓ Present</span>
                            )}
                            {log.status === 'Late' && (
                              <span style={styles.statusPillOrange}>⏰ Late</span>
                            )}
                            {log.status === 'Absent' && (
                              <span style={styles.deletePillBtn}>✕ Absent</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {activeTab === 'old_students' && (
          <div style={styles.glassPanel}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '20px', color: '#ffffff' }}>
                  🎓 Alumni Archive & Graduation Certificates
                </h2>
                <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#9ca3af' }}>
                  Graduated student records: store personal details, graduation year, and digital graduation certificates (PDF / Image)
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={styles.glassTotalBadge}>
                  Total Alumni: <strong style={{ color: '#DDF839' }}>{oldStudents.length}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setShowAddOldForm(!showAddOldForm)}
                  style={styles.neonLimeBtnSmall}
                >
                  {showAddOldForm ? '✕ Cancel' : '+ Add Alumni'}
                </button>
              </div>
            </div>

            {showAddOldForm && (
              <form
                onSubmit={handleSaveOldStudent}
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(221, 248, 57, 0.35)',
                  borderRadius: '16px',
                  padding: '18px',
                  marginBottom: '18px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px'
                }}
              >
                <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#DDF839' }}>
                  Add Graduated Student & Certificate
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                  <div>
                    <label style={styles.darkLabel}>STUDENT FULL NAME *</label>
                    <input
                      required
                      placeholder="Enter full name"
                      style={{ ...styles.darkGlassInput, width: '100%', boxSizing: 'border-box', marginTop: '4px' }}
                      value={oldStudentForm.full_name}
                      onChange={e => setOldStudentForm({ ...oldStudentForm, full_name: e.target.value })}
                    />
                  </div>

                  <div>
                    <label style={styles.darkLabel}>IC NUMBER *</label>
                    <input
                      required
                      placeholder="e.g. 000000000000"
                      style={{ ...styles.darkGlassInput, width: '100%', boxSizing: 'border-box', marginTop: '4px' }}
                      value={oldStudentForm.ic_number}
                      onChange={e => setOldStudentForm({ ...oldStudentForm, ic_number: e.target.value })}
                    />
                  </div>

                  <div>
                    <label style={styles.darkLabel}>GRADUATION YEAR *</label>
                    <input
                      required
                      type="number"
                      min="1990"
                      max="2099"
                      placeholder="e.g. 2026"
                      style={{ ...styles.darkGlassInput, width: '100%', boxSizing: 'border-box', marginTop: '4px' }}
                      value={oldStudentForm.graduation_year}
                      onChange={e => setOldStudentForm({ ...oldStudentForm, graduation_year: e.target.value })}
                    />
                  </div>

                  <div>
                    <label style={styles.darkLabel}>GRADUATED CLASS</label>
                    <input
                      placeholder="e.g. 5 Amethyst"
                      style={{ ...styles.darkGlassInput, width: '100%', boxSizing: 'border-box', marginTop: '4px' }}
                      value={oldStudentForm.last_class}
                      onChange={e => setOldStudentForm({ ...oldStudentForm, last_class: e.target.value })}
                    />
                  </div>

                  <div>
                    <label style={styles.darkLabel}>CONTACT PHONE</label>
                    <input
                      placeholder="+60123456789"
                      style={{ ...styles.darkGlassInput, width: '100%', boxSizing: 'border-box', marginTop: '4px' }}
                      value={oldStudentForm.phone}
                      onChange={e => setOldStudentForm({ ...oldStudentForm, phone: e.target.value })}
                    />
                  </div>

                  <div>
                    <label style={styles.darkLabel}>GRADUATION CERTIFICATE (PDF / IMAGE)</label>
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,.webp"
                      onChange={e => setOldCertFile(e.target.files?.[0] || null)}
                      style={{ ...styles.darkGlassInput, width: '100%', boxSizing: 'border-box', marginTop: '4px', padding: '8px 10px' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '4px' }}>
                  <button type="button" onClick={() => setShowAddOldForm(false)} style={styles.pillDarkBtn}>
                    Cancel
                  </button>
                  <button type="submit" disabled={uploadingOldCert} style={styles.neonLimeBtnSmall}>
                    {uploadingOldCert ? 'Uploading & Saving...' : '💾 Save Alumni Record'}
                  </button>
                </div>
              </form>
            )}

            <div style={{ overflowX: 'auto' }}>
              <table style={styles.studentTable}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left' }}>
                    <th style={styles.th}>Student Name & IC</th>
                    <th style={styles.th}>Graduation Year</th>
                    <th style={styles.th}>Graduated Class</th>
                    <th style={styles.th}>Phone</th>
                    <th style={styles.th}>Graduation Certificate</th>
                    <th style={{ ...styles.th, textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOldStudents.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ padding: '32px', textAlign: 'center', color: '#9ca3af' }}>
                        No alumni records found. Click <strong style={{ color: '#DDF839' }}>+ Add Alumni</strong> to add graduated students and upload certificates.
                      </td>
                    </tr>
                  ) : (
                    filteredOldStudents.map(oldStu => (
                      <tr key={oldStu.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                        <td style={styles.td}>
                          <div style={{ fontWeight: 600, color: '#ffffff', fontSize: '14px' }}>{oldStu.full_name}</div>
                          <div style={{ fontSize: '11px', color: '#DDF839', marginTop: '2px' }}>IC: {oldStu.ic_number}</div>
                        </td>
                        <td style={styles.td}>
                          <span style={styles.statusPillLime}>🎓 Class of {oldStu.graduation_year}</span>
                        </td>
                        <td style={{ ...styles.td, color: '#d1d5db' }}>{oldStu.last_class || '-'}</td>
                        <td style={{ ...styles.td, color: '#d1d5db' }}>{oldStu.phone || '-'}</td>
                        <td style={styles.td}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            {oldStu.certificate_url ? (
                              <a
                                href={oldStu.certificate_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                  backgroundColor: 'rgba(168, 85, 247, 0.2)',
                                  color: '#e9d5ff',
                                  border: '1px solid rgba(168, 85, 247, 0.45)',
                                  padding: '5px 12px',
                                  borderRadius: '999px',
                                  fontSize: '12px',
                                  fontWeight: 600,
                                  textDecoration: 'none'
                                }}
                              >
                                📄 View Certificate ({oldStu.certificate_name ? oldStu.certificate_name.slice(0, 14) : 'File'})
                              </a>
                            ) : (
                              <span style={{ fontSize: '12px', color: '#9ca3af' }}>Not uploaded</span>
                            )}

                            <label
                              style={{
                                ...styles.pillDarkBtn,
                                cursor: 'pointer',
                                display: 'inline-block'
                              }}
                            >
                              {replacingId === oldStu.id
                                ? 'Uploading...'
                                : oldStu.certificate_url
                                ? 'Replace File'
                                : '📤 Upload File'}
                              <input
                                type="file"
                                accept=".pdf,.png,.jpg,.jpeg,.webp"
                                style={{ display: 'none' }}
                                disabled={replacingId === oldStu.id}
                                onChange={e => {
                                  const f = e.target.files?.[0]
                                  if (f) handleReplaceOldCertificate(oldStu, f)
                                }}
                              />
                            </label>
                          </div>
                        </td>
                        <td style={{ ...styles.td, textAlign: 'right' }}>
                          <button
                            type="button"
                            onClick={() => handleDeleteOldStudent(oldStu)}
                            style={styles.deletePillBtn}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

const styles: { [key: string]: React.CSSProperties } = {
  ambientBgPage: {
    minHeight: '100vh',
    backgroundColor: '#0b0a0f',
    backgroundImage: `
      radial-gradient(circle at 85% 12%, rgba(126, 34, 206, 0.38) 0%, transparent 45%),
      radial-gradient(circle at 12% 85%, rgba(190, 65, 55, 0.28) 0%, transparent 45%),
      radial-gradient(circle at 50% 50%, rgba(24, 22, 34, 0.9) 0%, #0b0a0f 100%)
    `,
    color: '#ffffff'
  },
  ambientBgCenter: {
    minHeight: '100vh',
    backgroundColor: '#0b0a0f',
    backgroundImage: `
      radial-gradient(circle at 80% 15%, rgba(126, 34, 206, 0.42) 0%, transparent 48%),
      radial-gradient(circle at 18% 85%, rgba(190, 65, 55, 0.32) 0%, transparent 48%)
    `,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '24px'
  },
  glassPanel: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderRadius: '20px',
    padding: '20px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.35)'
  },
  glassHeroCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    backdropFilter: 'blur(22px)',
    WebkitBackdropFilter: 'blur(22px)',
    borderRadius: '22px',
    padding: '24px',
    border: '1px solid rgba(255, 255, 255, 0.12)',
    boxShadow: '0 12px 36px rgba(0, 0, 0, 0.35)',
    color: '#ffffff'
  },
  glassTotalBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    color: '#e5e7eb',
    padding: '7px 16px',
    borderRadius: '999px',
    fontSize: '13px',
    border: '1px solid rgba(255, 255, 255, 0.12)'
  },
  glassLoginCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    backdropFilter: 'blur(24px)',
    WebkitBackdropFilter: 'blur(24px)',
    padding: '38px 32px',
    borderRadius: '24px',
    width: '100%',
    maxWidth: '390px',
    textAlign: 'center',
    border: '1px solid rgba(255, 255, 255, 0.12)',
    boxShadow: '0 16px 40px rgba(0, 0, 0, 0.45)'
  },
  glassFormContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    backdropFilter: 'blur(24px)',
    WebkitBackdropFilter: 'blur(24px)',
    padding: '28px',
    borderRadius: '24px',
    width: '100%',
    maxWidth: '460px',
    border: '1px solid rgba(255, 255, 255, 0.12)',
    boxShadow: '0 16px 40px rgba(0, 0, 0, 0.45)'
  },
  topGlassHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '14px',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    backdropFilter: 'blur(18px)',
    WebkitBackdropFilter: 'blur(18px)',
    padding: '12px 18px',
    borderRadius: '999px',
    border: '1px solid rgba(255, 255, 255, 0.08)'
  },
  pillActiveLime: {
    backgroundColor: '#DDF839',
    color: '#111827',
    border: 'none',
    padding: '8px 18px',
    borderRadius: '999px',
    fontWeight: 'bold',
    fontSize: '13px',
    cursor: 'pointer'
  },
  pillDarkBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    color: '#e5e7eb',
    border: '1px solid rgba(255, 255, 255, 0.12)',
    padding: '7px 14px',
    borderRadius: '999px',
    fontSize: '12px',
    cursor: 'pointer'
  },
  editPillBtn: {
    backgroundColor: 'rgba(221, 248, 57, 0.16)',
    color: '#DDF839',
    border: '1px solid rgba(221, 248, 57, 0.4)',
    padding: '5px 12px',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer'
  },
  deletePillBtn: {
    backgroundColor: 'rgba(244, 63, 94, 0.16)',
    color: '#fb7185',
    border: '1px solid rgba(244, 63, 94, 0.35)',
    padding: '5px 12px',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer'
  },
  statusPillLime: {
    backgroundColor: 'rgba(221, 248, 57, 0.16)',
    color: '#DDF839',
    padding: '5px 12px',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: 'bold'
  },
  statusPillOrange: {
    backgroundColor: 'rgba(251, 146, 60, 0.16)',
    color: '#fb923c',
    border: '1px solid rgba(251, 146, 60, 0.35)',
    padding: '5px 12px',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: 'bold'
  },
  statusBtnPresentActive: {
    backgroundColor: '#DDF839',
    color: '#111827',
    border: '1px solid #DDF839',
    padding: '6px 12px',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  statusBtnLateActive: {
    backgroundColor: '#fb923c',
    color: '#111827',
    border: '1px solid #fb923c',
    padding: '6px 12px',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  statusBtnAbsentActive: {
    backgroundColor: '#fb7185',
    color: '#ffffff',
    border: '1px solid #fb7185',
    padding: '6px 12px',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  circleLimeBtn: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    backgroundColor: '#DDF839',
    color: '#111827',
    border: 'none',
    fontSize: '20px',
    fontWeight: 'bold',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer'
  },
  headerSearchBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '999px',
    padding: '7px 14px',
    minWidth: '210px'
  },
  headerSearchInput: {
    background: 'none',
    border: 'none',
    outline: 'none',
    color: '#ffffff',
    fontSize: '13px',
    width: '100%'
  },
  neonLimeBtn: {
    backgroundColor: '#DDF839',
    color: '#111827',
    border: 'none',
    padding: '12px 20px',
    borderRadius: '999px',
    fontWeight: 'bold',
    fontSize: '15px',
    cursor: 'pointer'
  },
  neonLimeBtnSmall: {
    backgroundColor: '#DDF839',
    color: '#111827',
    border: 'none',
    padding: '7px 14px',
    borderRadius: '999px',
    fontWeight: 'bold',
    fontSize: '12px',
    cursor: 'pointer'
  },
  neonFilterBadge: {
    backgroundColor: 'rgba(221, 248, 57, 0.18)',
    color: '#DDF839',
    border: '1px solid #DDF839',
    padding: '4px 12px',
    borderRadius: '999px',
    fontSize: '12px',
    cursor: 'pointer',
    fontWeight: 'bold'
  },
  logoImage: {
    width: '105px',
    height: '105px',
    borderRadius: '50%',
    background: 'white',
    objectFit: 'contain',
    display: 'block',
    margin: '0 auto 16px',
    border: '3px solid #DDF839',
    padding: '3px'
  },
  togglePwdBtn: {
    position: 'absolute',
    right: '14px',
    background: 'none',
    border: 'none',
    color: '#DDF839',
    fontSize: '12px',
    cursor: 'pointer',
    fontWeight: 'bold'
  },
  darkLabel: {
    color: '#9ca3af',
    fontWeight: 'bold',
    fontSize: '11px',
    letterSpacing: '0.8px'
  },
  darkGlassInput: {
    padding: '11px 14px',
    borderRadius: '12px',
    border: '1px solid rgba(255, 255, 255, 0.14)',
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    fontSize: '14px',
    color: '#ffffff',
    outline: 'none'
  },
  darkGlassSelect: {
    padding: '11px 14px',
    borderRadius: '12px',
    border: '1px solid rgba(255, 255, 255, 0.14)',
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    fontSize: '14px',
    color: '#ffffff',
    outline: 'none'
  },
  darkInlineForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    padding: '14px',
    borderRadius: '14px',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    marginBottom: '14px'
  },
  largeFormGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '20px',
    alignItems: 'center'
  },
  secondarySplit: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
    gap: '20px',
    alignItems: 'start'
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px'
  },
  studentTable: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '13px'
  },
  th: {
    padding: '10px 12px',
    color: '#9ca3af',
    fontWeight: 600,
    fontSize: '12px'
  },
  td: {
    padding: '12px'
  }
}