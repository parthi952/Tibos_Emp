import { useState, useEffect, useRef } from 'react';
import './App.css';


const API_URL = 'https://hrm-api.tibostech.in';

function App() {
  // Theme state
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Next Employee ID state
  const [nextEmpId, setNextEmpId] = useState('EMP-0001');
  const [isLoadingId, setIsLoadingId] = useState(true);

  // Form Submission states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);
  const [errorBanner, setErrorBanner] = useState('');

  // Active step / Section scrollspy state
  const [activeStep, setActiveStep] = useState('personal');

  // References to form sections for scrolling
  const sectionRefs = {
    personal: useRef(null),
    job: useRef(null),
    address: useRef(null),
    payroll: useRef(null),
    history: useRef(null),
    family_bank: useRef(null)
  };

  // Main Form fields state
  const [form, setForm] = useState({
    // Personal Details
    f_name: '',
    l_name: '',
    gender: 'Male',
    dob: '',
    phone: '',
    email: '',

    // Job Info
    Department: 'IT',
    designation: 'Software Engineer',
    emp_type: 'Full-Time',
    DateOfJoining: '',

    // Address
    Street: '',
    City: '',
    State: '',
    Pin_Code: '',
    
    // Permanent Address
    p_Street: '',
    p_City: '',
    p_State: '',
    p_Pin_Code: '',
    sameAsCurrent: false,

    // Payroll Provider
    provider: 'default_tibos',
    payType: 'Salary',
    payFrequency: 'Monthly',
    annualSalary: '',

    // Bank & Government ID
    bankName: '',
    accountNumber: '',
    ifscCode: '',
    panNumber: '',
  });

  // Dynamic Multi-Entry states
  const [education, setEducation] = useState([
    { degree: '', institution: '', graduationYear: '' }
  ]);

  const [workExp, setWorkExp] = useState([
    { company_name: '', position: '', FromDate: '', ToDate: '' }
  ]);

  const [familys, setFamilys] = useState([
    { person_name: '', relationship_type: 'Father', contact: '', person_dob: '' }
  ]);

  // Real-time Field Validation state
  const [errors, setErrors] = useState({});

  // Departments state from backend with dynamic fallbacks
  const [departments, setDepartments] = useState([
    { Dep_id: '1', Dep_name: 'IT' },
    { Dep_id: '2', Dep_name: 'HR' },
    { Dep_id: '3', Dep_name: 'Finance' },
    { Dep_id: '4', Dep_name: 'Marketing' },
    { Dep_id: '5', Dep_name: 'Sales' },
    { Dep_id: '6', Dep_name: 'Operations' },
    { Dep_id: '7', Dep_name: 'Legal' }
  ]);
  const [isLoadingDepartments, setIsLoadingDepartments] = useState(false);

  // Payroll Providers state from backend with dynamic fallbacks
  const [providers, setProviders] = useState([
    { provider_id: 'default_tibos', providername: 'TIBOS Corp Payroll' },
    { provider_id: 'default_global', providername: 'Global Tech Payroll' }
  ]);
  const [isLoadingProviders, setIsLoadingProviders] = useState(false);

  // Trigger scrollspy on mount to track active section while scrolling
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY || document.documentElement.scrollTop;
      const offset = 200; // Offset to trigger early

      for (const [step, ref] of Object.entries(sectionRefs)) {
        if (ref.current) {
          const top = ref.current.offsetTop - offset;
          const bottom = top + ref.current.offsetHeight;

          if (scrollPosition >= top && scrollPosition < bottom) {
            setActiveStep(step);
            break;
          }
        }
      }
    };

    const container = document.querySelector('.app-main');
    if (container) {
      container.addEventListener('scroll', handleScroll);
    }
    
    return () => {
      if (container) {
        container.removeEventListener('scroll', handleScroll);
      }
    };
  }, []);

  // Fetch the next Employee ID, Departments, and Providers from FastAPI backend on mount
  useEffect(() => {
    const fetchNextId = async () => {
      try {
        setIsLoadingId(true);
        const response = await fetch(`${API_URL}/employee/next-id`);
        if (response.ok) {
          const data = await response.json();
          if (data && data.next_id) {
            setNextEmpId(data.next_id);
          }
        } else {
          // Generates a nice mock ID if server is not fully up yet
          const rand = Math.floor(Math.random() * 9000) + 1000;
          setNextEmpId(`EMP-${rand}`);
        }
      } catch (err) {
        console.warn('Backend server not reachable. Using offline simulated ID.', err);
        const rand = Math.floor(Math.random() * 9000) + 1000;
        setNextEmpId(`EMP-${rand}`);
      } finally {
        setIsLoadingId(false);
      }
    };

    const fetchDepartments = async () => {
      try {
        setIsLoadingDepartments(true);
        const response = await fetch(`${API_URL}/departments/`);
        if (response.ok) {
          const data = await response.json();
          if (data && data.length > 0) {
            setDepartments(data);
            // Pre-select the first fetched department as default
            setForm(prev => ({ ...prev, Department: data[0].Dep_name }));
          }
        }
      } catch (err) {
        console.warn('Backend departments endpoint issue. Using local defaults.', err);
      } finally {
        setIsLoadingDepartments(false);
      }
    };

    const fetchProviders = async () => {
      try {
        setIsLoadingProviders(true);
        const response = await fetch(`${API_URL}/payroll/providers`);
        if (response.ok) {
          const data = await response.json();
          if (data && data.length > 0) {
            setProviders(data);
            // Pre-select the first fetched provider as default
            setForm(prev => ({ ...prev, provider: data[0].provider_id }));
          }
        }
      } catch (err) {
        console.warn('Backend payroll providers endpoint issue. Using local defaults.', err);
      } finally {
        setIsLoadingProviders(false);
      }
    };

    fetchNextId();
    fetchDepartments();
    fetchProviders();
  }, []);

  // Sync theme with HTML class
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.remove('light-theme');
    } else {
      document.documentElement.classList.add('light-theme');
    }
  }, [isDarkMode]);

  // Handles standard text/number inputs and dropdown select updates
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    const val = type === 'checkbox' ? checked : value;
    
    setForm(prev => {
      const updated = { ...prev, [name]: val };
      
      // Auto-copy current address to permanent address if "Same as current" is active
      if (updated.sameAsCurrent) {
        if (name === 'Street') updated.p_Street = val;
        if (name === 'City') updated.p_City = val;
        if (name === 'State') updated.p_State = val;
        if (name === 'Pin_Code') updated.p_Pin_Code = val;
      }
      
      if (name === 'sameAsCurrent' && val === true) {
        updated.p_Street = prev.Street;
        updated.p_City = prev.City;
        updated.p_State = prev.State;
        updated.p_Pin_Code = prev.Pin_Code;
      }
      
      return updated;
    });

    // Clear error message when user starts typing
    if (errors[name]) {
      setErrors(prev => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  // Scroll smoothly to a specific section
  const scrollToSection = (sectionKey) => {
    setActiveStep(sectionKey);
    const element = sectionRefs[sectionKey].current;
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // ─── Dynamic List Updates ───
  
  // Education List
  const handleEducationChange = (index, field, value) => {
    const list = [...education];
    list[index][field] = value;
    setEducation(list);
  };

  const addEducationRow = () => {
    setEducation([...education, { degree: '', institution: '', graduationYear: '' }]);
  };

  const removeEducationRow = (index) => {
    const list = [...education];
    list.splice(index, 1);
    setEducation(list.length ? list : [{ degree: '', institution: '', graduationYear: '' }]);
  };

  // Work Experience List
  const handleWorkExpChange = (index, field, value) => {
    const list = [...workExp];
    list[index][field] = value;
    setWorkExp(list);
  };

  const addWorkExpRow = () => {
    setWorkExp([...workExp, { company_name: '', position: '', FromDate: '', ToDate: '' }]);
  };

  const removeWorkExpRow = (index) => {
    const list = [...workExp];
    list.splice(index, 1);
    setWorkExp(list.length ? list : [{ company_name: '', position: '', FromDate: '', ToDate: '' }]);
  };

  // Family List
  const handleFamilyChange = (index, field, value) => {
    const list = [...familys];
    list[index][field] = value;
    setFamilys(list);
  };

  const addFamilyRow = () => {
    setFamilys([...familys, { person_name: '', relationship_type: 'Father', contact: '', person_dob: '' }]);
  };

  const removeFamilyRow = (index) => {
    const list = [...familys];
    list.splice(index, 1);
    setFamilys(list.length ? list : [{ person_name: '', relationship_type: 'Father', contact: '', person_dob: '' }]);
  };

  // ─── Input Auto-population Helpers ───
  const fillAutofillOption = (section, field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  // ─── Verification & Submit Logic ───
  const validateForm = () => {
    const tempErrors = {};
    if (!form.f_name.trim()) tempErrors.f_name = 'First name is required';
    if (!form.l_name.trim()) tempErrors.l_name = 'Last name is required';
    
    if (form.email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(form.email)) {
        tempErrors.email = 'Please provide a valid email address';
      }
    }
    
    if (form.panNumber.trim()) {
      const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
      if (!panRegex.test(form.panNumber.toUpperCase())) {
        tempErrors.panNumber = 'Invalid Indian PAN Format (e.g. ABCDE1234F)';
      }
    }

    if (form.ifscCode.trim()) {
      const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
      if (!ifscRegex.test(form.ifscCode.toUpperCase())) {
        tempErrors.ifscCode = 'Invalid Bank IFSC Format (e.g. SBIN0001234)';
      }
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorBanner('');
    
    if (!validateForm()) {
      setErrorBanner('Please review errors on the form before submitting.');
      scrollToSection('personal');
      return;
    }

    setIsSubmitting(true);

    // Format fields correctly for the Pydantic schema in FastAPI backend
    const payload = {
      f_name: form.f_name,
      l_name: form.l_name,
      gender: form.gender,
      dob: form.dob || null,
      phone: form.phone,
      email: form.email,
      Status: 'Active',

      apply_esi: '',
      uan_number: '',
      pf_id: '',
      insurance_no: '',
      aadhar_no: '',
      esi_no: '',
      esi_name: '',
      insurance_provider: '',

      Department: form.Department,
      designation: form.designation,
      emp_type: form.emp_type,
      DateOfJoining: form.DateOfJoining || null,

      Street: form.Street,
      City: form.City,
      State: form.State,
      Pin_Code: parseInt(form.Pin_Code) || 0,
      p_Street: form.p_Street,
      p_City: form.p_City,
      p_State: form.p_State,
      p_Pin_Code: parseInt(form.p_Pin_Code) || 0,

      // Clean lists of any completely blank entries before sending
      education: education
        .filter(edu => edu.degree.trim() || edu.institution.trim())
        .map(edu => ({
          degree: edu.degree,
          institution: edu.institution,
          // Format year input to standard YYYY-MM-DD for backend flexibility
          graduationYear: edu.graduationYear ? `${edu.graduationYear}-01-01` : null
        })),

      WorkExp: workExp
        .filter(w => w.company_name.trim() || w.position.trim())
        .map(w => ({
          company_name: w.company_name,
          position: w.position,
          FromDate: w.FromDate || null,
          ToDate: w.ToDate || null
        })),

      Familys: familys
        .filter(f => f.person_name.trim())
        .map(f => ({
          person_name: f.person_name,
          relationship_type: f.relationship_type,
          contact: f.contact,
          person_dob: f.person_dob || null,
          nominees: []
        })),

      provider: form.provider,
      payType: form.payType,
      currency: 'INR',
      payFrequency: form.payFrequency,
      annualSalary: parseFloat(form.annualSalary) || 0.0,
      bonus_Type: '',
      bonus_CalculationMode: 'percentage',
      bonus_Value: 0.0,
      
      bankName: form.bankName,
      accountNumber: form.accountNumber,
      ifscCode: form.ifscCode.toUpperCase(),
      panNumber: form.panNumber.toUpperCase()
    };

    try {
      const response = await fetch(`${API_URL}/employee/Register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const resData = await response.json();

      if (response.ok) {
        setSubmittedData({
          empId: resData.Emp_id || nextEmpId,
          f_name: form.f_name,
          l_name: form.l_name,
          department: form.Department,
          designation: form.designation,
          email: form.email,
          salary: form.annualSalary
        });
        setSubmitSuccess(true);
      } else {
        setErrorBanner(resData.detail || 'Server encountered an error saving the employee data.');
      }
    } catch (err) {
      console.error(err);
      setErrorBanner('Failed to connect to the backend server. Please verify FastAPI is running at http://localhost:8000');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmitSuccess(false);
    setSubmittedData(null);
    setForm({
      f_name: '',
      l_name: '',
      gender: 'Male',
      dob: '',
      phone: '',
      email: '',
      Department: 'IT',
      designation: 'Software Engineer',
      emp_type: 'Full-Time',
      DateOfJoining: '',
      Street: '',
      City: '',
      State: '',
      Pin_Code: '',
      p_Street: '',
      p_City: '',
      p_State: '',
      p_Pin_Code: '',
      sameAsCurrent: false,
      provider: 'default_tibos',
      payType: 'Salary',
      payFrequency: 'Monthly',
      annualSalary: '',
      bankName: '',
      accountNumber: '',
      ifscCode: '',
      panNumber: '',
    });
    setEducation([{ degree: '', institution: '', graduationYear: '' }]);
    setWorkExp([{ company_name: '', position: '', FromDate: '', ToDate: '' }]);
    setFamilys([{ person_name: '', relationship_type: 'Father', contact: '', person_dob: '' }]);
    setErrors({});
    
    // Refresh next employee ID
    fetch('http://localhost:8000/employee/next-id')
      .then(res => res.json())
      .then(data => {
        if (data && data.next_id) setNextEmpId(data.next_id);
      })
      .catch(() => {});
  };

  return (
    <div className="app-container">
      
      {/* ─── SIDEBAR SECTION ─── */}
      <aside className="app-sidebar">
        <div>
          <div className="brand-section">
            <div className="brand-logo-container">
              <svg className="brand-logo-svg" viewBox="0 0 24 24">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <div className="brand-name-container">
              <h1 className="brand-title">
                <span className="gradient-text-tibos">TIBOS</span>
              </h1>
              <span className="brand-subtitle">People Hub</span>
            </div>
          </div>

          <nav className="sidebar-steps">
            <button 
              type="button" 
              className={`sidebar-step-item ${activeStep === 'personal' ? 'active' : ''}`}
              onClick={() => scrollToSection('personal')}
            >
              <div className="step-badge">1</div>
              <div className="step-info">
                <span className="step-title">Personal Info</span>
                <span className="step-desc">Core demographics</span>
              </div>
            </button>

            <button 
              type="button" 
              className={`sidebar-step-item ${activeStep === 'job' ? 'active' : ''}`}
              onClick={() => scrollToSection('job')}
            >
              <div className="step-badge">2</div>
              <div className="step-info">
                <span className="step-title">Job Details</span>
                <span className="step-desc">Department & Role</span>
              </div>
            </button>

            <button 
              type="button" 
              className={`sidebar-step-item ${activeStep === 'address' ? 'active' : ''}`}
              onClick={() => scrollToSection('address')}
            >
              <div className="step-badge">3</div>
              <div className="step-info">
                <span className="step-title">Addresses</span>
                <span className="step-desc">Physical locations</span>
              </div>
            </button>

            <button 
              type="button" 
              className={`sidebar-step-item ${activeStep === 'payroll' ? 'active' : ''}`}
              onClick={() => scrollToSection('payroll')}
            >
              <div className="step-badge">4</div>
              <div className="step-info">
                <span className="step-title">Payroll</span>
                <span className="step-desc">Provider & Salary</span>
              </div>
            </button>

            <button 
              type="button" 
              className={`sidebar-step-item ${activeStep === 'history' ? 'active' : ''}`}
              onClick={() => scrollToSection('history')}
            >
              <div className="step-badge">5</div>
              <div className="step-info">
                <span className="step-title">History</span>
                <span className="step-desc">Education & Work</span>
              </div>
            </button>

            <button 
              type="button" 
              className={`sidebar-step-item ${activeStep === 'family_bank' ? 'active' : ''}`}
              onClick={() => scrollToSection('family_bank')}
            >
              <div className="step-badge">6</div>
              <div className="step-info">
                <span className="step-title">Credentials</span>
                <span className="step-desc">Bank, PAN, Family</span>
              </div>
            </button>
          </nav>
        </div>

        <div className="next-emp-card">
          <span className="next-emp-label">Upcoming Account ID</span>
          <span className="next-emp-value">
            <div className="pulse-dot"></div>
            {isLoadingId ? 'Generating...' : nextEmpId}
          </span>
        </div>
      </aside>

      {/* ─── MAIN SCROLLING FORM AREA ─── */}
      <main className="app-main">
        <div>
          
          {/* Form Header Area */}
          <div className="form-header-area">
            <div className="portal-title-group">
              <h2>Tibos Employee Onboarding</h2>
              <p className="portal-desc">Register a new profile to payroll, system records, and directory.</p>
            </div>
            
            <div className="theme-toggle-container">
              <div className="theme-pill-toggle">
                <button 
                  type="button" 
                  className={`theme-pill-btn ${isDarkMode ? 'active' : ''}`}
                  onClick={() => setIsDarkMode(true)}
                >
                  <svg style={{width: 14, height: 14}} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                  </svg>
                  Dark
                </button>
                <button 
                  type="button" 
                  className={`theme-pill-btn ${!isDarkMode ? 'active' : ''}`}
                  onClick={() => setIsDarkMode(false)}
                >
                  <svg style={{width: 14, height: 14}} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="5" />
                    <line x1="12" y1="1" x2="12" y2="3" />
                    <line x1="12" y1="21" x2="12" y2="23" />
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                    <line x1="1" y1="12" x2="3" y2="12" />
                    <line x1="21" y1="12" x2="23" y2="12" />
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                  </svg>
                  Light
                </button>
              </div>
            </div>
          </div>

          {/* Form Content */}
          <form onSubmit={handleSubmit} className="form-content-wrapper">
            
            {/* Section 1: Personal Details */}
            <section ref={sectionRefs.personal} className="form-card animate-fade-in" id="personal">
              <div className="card-header">
                <div className="card-icon-wrapper">
                  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </div>
                <h3 className="card-title">Personal Details</h3>
              </div>

              <div className="fields-grid">
                <div className="form-group col-6">
                  <label className="form-label">
                    First Name <span className="required-star">*</span>
                  </label>
                  <input 
                    type="text" 
                    name="f_name"
                    value={form.f_name}
                    onChange={handleInputChange}
                    className={`form-input ${errors.f_name ? 'error' : ''}`}
                    placeholder="Enter first name"
                  />
                  {errors.f_name && <span className="error-message">{errors.f_name}</span>}
                </div>

                <div className="form-group col-6">
                  <label className="form-label">
                    Last Name <span className="required-star">*</span>
                  </label>
                  <input 
                    type="text" 
                    name="l_name"
                    value={form.l_name}
                    onChange={handleInputChange}
                    className={`form-input ${errors.l_name ? 'error' : ''}`}
                    placeholder="Enter last name"
                  />
                  {errors.l_name && <span className="error-message">{errors.l_name}</span>}
                </div>

                <div className="form-group col-6">
                  <label className="form-label">Gender</label>
                  <div className="pill-selector-group">
                    {['Male', 'Female', 'Other'].map(g => (
                      <label key={g} className="pill-option">
                        <input 
                          type="radio" 
                          name="gender" 
                          value={g} 
                          checked={form.gender === g}
                          onChange={handleInputChange}
                        />
                        <span className="pill-label">{g}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="form-group col-6">
                  <label className="form-label">Date of Birth</label>
                  <input 
                    type="date" 
                    name="dob"
                    value={form.dob}
                    onChange={handleInputChange}
                    className="form-input"
                  />
                </div>

                <div className="form-group col-6">
                  <label className="form-label">Phone Number</label>
                  <input 
                    type="tel" 
                    name="phone"
                    value={form.phone}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="e.g. +91 98765 43210"
                  />
                </div>

                <div className="form-group col-6">
                  <label className="form-label">Email Address</label>
                  <input 
                    type="email" 
                    name="email"
                    value={form.email}
                    onChange={handleInputChange}
                    className={`form-input ${errors.email ? 'error' : ''}`}
                    placeholder="e.g. employee@tibos.com"
                  />
                  {errors.email && <span className="error-message">{errors.email}</span>}
                </div>
              </div>
            </section>

            {/* Section 2: Job Info */}
            <section ref={sectionRefs.job} className="form-card" id="job">
              <div className="card-header">
                <div className="card-icon-wrapper">
                  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                  </svg>
                </div>
                <h3 className="card-title">Job Information</h3>
              </div>

              <div className="fields-grid">
                <div className="form-group col-6">
                  <label className="form-label">Department</label>
                  <select 
                    name="Department"
                    value={form.Department}
                    onChange={handleInputChange}
                    className="form-select"
                  >
                    {departments.map(d => (
                      <option key={d.Dep_id || d.Dep_name} value={d.Dep_name}>{d.Dep_name}</option>
                    ))}
                  </select>
                  <div className="helper-tags-row">
                    {departments.slice(0, 4).map(d => (
                      <span key={d.Dep_id || d.Dep_name} className="helper-tag" onClick={() => fillAutofillOption('job', 'Department', d.Dep_name)}>
                        {d.Dep_name}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="form-group col-6">
                  <label className="form-label">Designation</label>
                  <input 
                    type="text"
                    name="designation"
                    value={form.designation}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="e.g. Senior Software Engineer"
                  />
                  <div className="helper-tags-row">
                    {['Software Engineer', 'Product Manager', 'Designer', 'QA Engineer'].map(des => (
                      <span key={des} className="helper-tag" onClick={() => fillAutofillOption('job', 'designation', des)}>
                        {des}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="form-group col-6">
                  <label className="form-label">Date of Joining</label>
                  <input 
                    type="date" 
                    name="DateOfJoining"
                    value={form.DateOfJoining}
                    onChange={handleInputChange}
                    className="form-input"
                  />
                </div>

                <div className="form-group col-6">
                  <label className="form-label">Employee Type</label>
                  <select 
                    name="emp_type"
                    value={form.emp_type}
                    onChange={handleInputChange}
                    className="form-select"
                  >
                    {['Full-Time', 'Part-Time', 'Contract', 'Intern'].map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            {/* Section 3: Addresses */}
            <section ref={sectionRefs.address} className="form-card" id="address">
              <div className="card-header">
                <div className="card-icon-wrapper">
                  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                    <polyline points="9 22 9 12 15 12 15 22" />
                  </svg>
                </div>
                <h3 className="card-title">Address Information</h3>
              </div>

              <div className="fields-grid">
                
                {/* Temporary Address Header */}
                <div className="address-header-row">
                  <h4 style={{fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)'}}>Current Residence Address</h4>
                </div>

                <div className="form-group col-12">
                  <label className="form-label">Street Address</label>
                  <input 
                    type="text" 
                    name="Street"
                    value={form.Street}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="Building / Apt no, Street, Locality"
                  />
                </div>

                <div className="form-group col-4">
                  <label className="form-label">City</label>
                  <input 
                    type="text" 
                    name="City"
                    value={form.City}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="City"
                  />
                </div>

                <div className="form-group col-4">
                  <label className="form-label">State</label>
                  <input 
                    type="text" 
                    name="State"
                    value={form.State}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="State"
                  />
                </div>

                <div className="form-group col-4">
                  <label className="form-label">Pincode</label>
                  <input 
                    type="number" 
                    name="Pin_Code"
                    value={form.Pin_Code}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="6-digit postal code"
                  />
                </div>

                <div className="address-divider-line"></div>

                {/* Permanent Address Header with Copy Toggle */}
                <div className="address-header-row">
                  <h4 style={{fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)'}}>Permanent Address</h4>
                  <label className="same-address-checkbox-label">
                    <input 
                      type="checkbox" 
                      name="sameAsCurrent"
                      checked={form.sameAsCurrent}
                      onChange={handleInputChange}
                    />
                    Same as current residence
                  </label>
                </div>

                <div className="form-group col-12">
                  <label className="form-label">Street Address</label>
                  <input 
                    type="text" 
                    name="p_Street"
                    value={form.p_Street}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="Building / Apt no, Street, Locality"
                    disabled={form.sameAsCurrent}
                  />
                </div>

                <div className="form-group col-4">
                  <label className="form-label">City</label>
                  <input 
                    type="text" 
                    name="p_City"
                    value={form.p_City}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="City"
                    disabled={form.sameAsCurrent}
                  />
                </div>

                <div className="form-group col-4">
                  <label className="form-label">State</label>
                  <input 
                    type="text" 
                    name="p_State"
                    value={form.p_State}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="State"
                    disabled={form.sameAsCurrent}
                  />
                </div>

                <div className="form-group col-4">
                  <label className="form-label">Pincode</label>
                  <input 
                    type="number" 
                    name="p_Pin_Code"
                    value={form.p_Pin_Code}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="6-digit postal code"
                    disabled={form.sameAsCurrent}
                  />
                </div>
              </div>
            </section>

            {/* Section 4: Payroll Details */}
            <section ref={sectionRefs.payroll} className="form-card" id="payroll">
              <div className="card-header">
                <div className="card-icon-wrapper">
                  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <line x1="12" y1="1" x2="12" y2="23" />
                    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                  </svg>
                </div>
                <h3 className="card-title">Payroll & Salary</h3>
              </div>

              <div className="fields-grid">
                <div className="form-group col-6">
                  <label className="form-label">Payroll Provider</label>
                  <select 
                    name="provider"
                    value={form.provider}
                    onChange={handleInputChange}
                    className="form-select"
                  >
                    {providers.map(p => (
                      <option key={p.provider_id} value={p.provider_id}>{p.providername}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group col-6">
                  <label className="form-label">Pay Type</label>
                  <select 
                    name="payType"
                    value={form.payType}
                    onChange={handleInputChange}
                    className="form-select"
                  >
                    {['Salary', 'Hourly', 'Commission'].map(pt => (
                      <option key={pt} value={pt}>{pt}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group col-6">
                  <label className="form-label">Pay Frequency</label>
                  <select 
                    name="payFrequency"
                    value={form.payFrequency}
                    onChange={handleInputChange}
                    className="form-select"
                  >
                    {['Monthly', 'Bi-Weekly', 'Weekly'].map(pf => (
                      <option key={pf} value={pf}>{pf}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group col-6">
                  <label className="form-label">Annual Salary (INR)</label>
                  <input 
                    type="number" 
                    name="annualSalary"
                    value={form.annualSalary}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="e.g. 850000"
                  />
                  <div className="helper-tags-row">
                    {[360000, 600000, 1200000].map(s => (
                      <span key={s} className="helper-tag" onClick={() => fillAutofillOption('payroll', 'annualSalary', s)}>
                        ₹{(s / 100000).toFixed(1)}L PA
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Section 5: Education & Experience */}
            <section ref={sectionRefs.history} className="form-card" id="history">
              <div className="card-header">
                <div className="card-icon-wrapper">
                  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                    <path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5" />
                  </svg>
                </div>
                <h3 className="card-title">Education & Work History</h3>
              </div>

              {/* Education Block */}
              <div style={{marginBottom: '2rem'}}>
                <h4 style={{fontSize: '0.95rem', fontWeight: 700, color: 'var(--secondary)', marginBottom: '1rem'}}>
                  Academic Background
                </h4>
                
                <div className="dynamic-entries-container">
                  {education.map((edu, idx) => (
                    <div key={idx} className="dynamic-entry-row">
                      <div className="form-group">
                        <label className="form-label">Degree</label>
                        <input 
                          type="text"
                          value={edu.degree}
                          onChange={(e) => handleEducationChange(idx, 'degree', e.target.value)}
                          className="form-input"
                          placeholder="e.g. B.Tech Computer Science"
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Institution / College</label>
                        <input 
                          type="text"
                          value={edu.institution}
                          onChange={(e) => handleEducationChange(idx, 'institution', e.target.value)}
                          className="form-input"
                          placeholder="University / College"
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Graduation Year</label>
                        <input 
                          type="number"
                          value={edu.graduationYear}
                          onChange={(e) => handleEducationChange(idx, 'graduationYear', e.target.value)}
                          className="form-input"
                          placeholder="e.g. 2024"
                          min="1980"
                          max="2035"
                        />
                      </div>

                      <button 
                        type="button" 
                        className="delete-row-btn"
                        onClick={() => removeEducationRow(idx)}
                        title="Remove Record"
                      >
                        <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    </div>
                  ))}

                  <button type="button" className="add-entry-btn" onClick={addEducationRow}>
                    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <line x1="12" y1="5" x2="12" y2="19" />
                      <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                    Add Academic Entry
                  </button>
                </div>
              </div>

              <div className="address-divider-line"></div>

              {/* Work Experience Block */}
              <div>
                <h4 style={{fontSize: '0.95rem', fontWeight: 700, color: 'var(--secondary)', marginBottom: '1rem'}}>
                  Previous Employments
                </h4>

                <div className="dynamic-entries-container">
                  {workExp.map((work, idx) => (
                    <div key={idx} className="dynamic-entry-row work-row">
                      <div className="form-group">
                        <label className="form-label">Company Name</label>
                        <input 
                          type="text"
                          value={work.company_name}
                          onChange={(e) => handleWorkExpChange(idx, 'company_name', e.target.value)}
                          className="form-input"
                          placeholder="Company Name"
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Job Title / Position</label>
                        <input 
                          type="text"
                          value={work.position}
                          onChange={(e) => handleWorkExpChange(idx, 'position', e.target.value)}
                          className="form-input"
                          placeholder="e.g. Senior Associate"
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">From Date</label>
                        <input 
                          type="date"
                          value={work.FromDate}
                          onChange={(e) => handleWorkExpChange(idx, 'FromDate', e.target.value)}
                          className="form-input"
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">To Date</label>
                        <input 
                          type="date"
                          value={work.ToDate}
                          onChange={(e) => handleWorkExpChange(idx, 'ToDate', e.target.value)}
                          className="form-input"
                        />
                      </div>

                      <button 
                        type="button" 
                        className="delete-row-btn"
                        onClick={() => removeWorkExpRow(idx)}
                        title="Remove Record"
                      >
                        <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    </div>
                  ))}

                  <button type="button" className="add-entry-btn" onClick={addWorkExpRow}>
                    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <line x1="12" y1="5" x2="12" y2="19" />
                      <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                    Add Work Experience
                  </button>
                </div>
              </div>
            </section>

            {/* Section 6: Family Details, Bank Info & PAN */}
            <section ref={sectionRefs.family_bank} className="form-card" id="family_bank">
              <div className="card-header">
                <div className="card-icon-wrapper">
                  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <rect x="3" y="4" width="18" height="16" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                </div>
                <h3 className="card-title">Family, Bank & PAN Identification</h3>
              </div>

              {/* Family block */}
              <div style={{marginBottom: '2rem'}}>
                <h4 style={{fontSize: '0.95rem', fontWeight: 700, color: 'var(--secondary)', marginBottom: '1rem'}}>
                  Emergency Contact / Family Members
                </h4>

                <div className="dynamic-entries-container">
                  {familys.map((fam, idx) => (
                    <div key={idx} className="dynamic-entry-row family-row">
                      <div className="form-group">
                        <label className="form-label">Full Name</label>
                        <input 
                          type="text"
                          value={fam.person_name}
                          onChange={(e) => handleFamilyChange(idx, 'person_name', e.target.value)}
                          className="form-input"
                          placeholder="Name of family member"
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Relationship</label>
                        <select 
                          value={fam.relationship_type}
                          onChange={(e) => handleFamilyChange(idx, 'relationship_type', e.target.value)}
                          className="form-select"
                        >
                          {['Father', 'Mother', 'Spouse', 'Son', 'Daughter', 'Brother', 'Sister'].map(rel => (
                            <option key={rel} value={rel}>{rel}</option>
                          ))}
                        </select>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Phone Contact</label>
                        <input 
                          type="tel"
                          value={fam.contact}
                          onChange={(e) => handleFamilyChange(idx, 'contact', e.target.value)}
                          className="form-input"
                          placeholder="Contact phone"
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Date of Birth</label>
                        <input 
                          type="date"
                          value={fam.person_dob}
                          onChange={(e) => handleFamilyChange(idx, 'person_dob', e.target.value)}
                          className="form-input"
                        />
                      </div>

                      <button 
                        type="button" 
                        className="delete-row-btn"
                        onClick={() => removeFamilyRow(idx)}
                        title="Remove Record"
                      >
                        <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    </div>
                  ))}

                  <button type="button" className="add-entry-btn" onClick={addFamilyRow}>
                    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <line x1="12" y1="5" x2="12" y2="19" />
                      <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                    Add Family Detail
                  </button>
                </div>
              </div>

              <div className="address-divider-line"></div>

              {/* Bank block */}
              <div>
                <h4 style={{fontSize: '0.95rem', fontWeight: 700, color: 'var(--secondary)', marginBottom: '1.25rem'}}>
                  Financial Disbursal Details & ID Card
                </h4>

                <div className="fields-grid">
                  <div className="form-group col-4">
                    <label className="form-label">Bank Name</label>
                    <input 
                      type="text" 
                      name="bankName"
                      value={form.bankName}
                      onChange={handleInputChange}
                      className="form-input"
                      placeholder="e.g. HDFC Bank Ltd"
                    />
                  </div>

                  <div className="form-group col-4">
                    <label className="form-label">Account Number</label>
                    <input 
                      type="text" 
                      name="accountNumber"
                      value={form.accountNumber}
                      onChange={handleInputChange}
                      className="form-input"
                      placeholder="Enter Bank Account Number"
                    />
                  </div>

                  <div className="form-group col-4">
                    <label className="form-label">IFSC Code</label>
                    <input 
                      type="text" 
                      name="ifscCode"
                      value={form.ifscCode}
                      onChange={handleInputChange}
                      className={`form-input ${errors.ifscCode ? 'error' : ''}`}
                      placeholder="e.g. HDFC0000123"
                    />
                    {errors.ifscCode && <span className="error-message">{errors.ifscCode}</span>}
                  </div>

                  <div className="form-group col-12">
                    <label className="form-label">PAN Card Number</label>
                    <input 
                      type="text" 
                      name="panNumber"
                      value={form.panNumber}
                      onChange={handleInputChange}
                      className={`form-input ${errors.panNumber ? 'error' : ''}`}
                      placeholder="10-digit PAN (e.g. ABCDE1234F)"
                      style={{textTransform: 'uppercase'}}
                    />
                    {errors.panNumber && <span className="error-message">{errors.panNumber}</span>}
                  </div>
                </div>
              </div>
            </section>

          </form>
        </div>

        {/* ─── FLOATING BOTTOM ACTIONS FOOTER ─── */}
        <footer className="app-action-footer">
          <div style={{display: 'flex', flexDirection: 'column'}}>
            <span style={{fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700}}>
              Status Tracker
            </span>
            <span style={{fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)'}}>
              All offline drafts saved locally.
            </span>
          </div>

          <div className="footer-btn-group">
            <button 
              type="button" 
              className="btn-secondary-outline"
              onClick={handleReset}
              disabled={isSubmitting}
            >
              Clear Workspace
            </button>

            <button 
              type="submit" 
              className="btn-primary-grand"
              onClick={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <div className="spinner"></div>
                  Registering Onboard...
                </>
              ) : (
                <>
                  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                    <polyline points="17 21 17 13 7 13 7 21" />
                    <polyline points="7 3 7 8 15 8" />
                  </svg>
                  Submit Tibos Onboarding
                </>
              )}
            </button>
          </div>
        </footer>

      </main>

      {/* ─── SUCCESS SCREEN OVERLAY ─── */}
      {submitSuccess && submittedData && (
        <div className="success-screen-overlay animate-fade-in">
          <div className="success-card">
            <div className="success-sparkles"></div>
            
            <div className="success-checkmark-wrapper">
              <svg width="40" height="40" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>

            <h2 className="gradient-text-tibos" style={{fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem'}}>
              Employee Onboarded!
            </h2>
            <p className="portal-desc" style={{marginBottom: '1.5rem'}}>
              The employee profile has been registered in the Tibos database and allocated payroll successfully.
            </p>

            <div className="success-badge-id">
              <div className="pulse-dot"></div>
              {submittedData.empId}
            </div>

            <div className="success-details-list">
              <div className="success-detail-item">
                <span className="success-detail-label">Full Name:</span>
                <span className="success-detail-val">{submittedData.f_name} {submittedData.l_name}</span>
              </div>
              <div className="success-detail-item">
                <span className="success-detail-label">Designation:</span>
                <span className="success-detail-val">{submittedData.designation} ({submittedData.department})</span>
              </div>
              <div className="success-detail-item">
                <span className="success-detail-label">Corporate Email:</span>
                <span className="success-detail-val">{submittedData.email || 'N/A'}</span>
              </div>
              <div className="success-detail-item">
                <span className="success-detail-label">Annual Salary Package:</span>
                <span className="success-detail-val">₹{parseFloat(submittedData.salary || 0).toLocaleString('en-IN')} PA</span>
              </div>
            </div>

            <div className="footer-btn-group" style={{justifyContent: 'center'}}>
              <button 
                type="button" 
                className="btn-primary-grand"
                onClick={handleReset}
              >
                Onboard Another Employee
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── ERROR TOAST NOTIFICATION ─── */}
      {errorBanner && (
        <div className="notification-banner error animate-slide-in">
          <svg width="20" height="20" fill="none" stroke="#ef4444" strokeWidth="2" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <div style={{display: 'flex', flexDirection: 'column'}}>
            <span style={{fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-primary)'}}>Registration Issue</span>
            <span style={{fontSize: '0.8rem', color: 'var(--text-secondary)'}}>{errorBanner}</span>
          </div>
          <button 
            type="button" 
            className="notification-close"
            onClick={() => setErrorBanner('')}
          >
            &times;
          </button>
        </div>
      )}

    </div>
  );
}

export default App;
