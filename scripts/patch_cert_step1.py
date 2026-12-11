import re

file_path = "src/pages/LumixoraInternPortal.jsx"
with open(file_path, "r", encoding="utf-8") as f:
    code = f.read()

# 1. Update handleSaveCertDetails to enforce task completion check
old_save = """  const handleSaveCertDetails = (e) => {
    if (e) e.preventDefault();
    setCustomCertDetails(certEditForm);
    
    // Save per recipient
    const targetId = certEditForm.rollNumber || selectedRecipientId || session?.id || 'default';
    try {
      localStorage.setItem(`lumixora_custom_cert_details_${targetId}`, JSON.stringify(certEditForm));
      localStorage.setItem('lumixora_custom_cert_details_global', JSON.stringify(certEditForm));
    } catch (_) {}

    setCertEditModalOpen(false);
  };"""

new_save = """  const handleSaveCertDetails = (e) => {
    if (e) e.preventDefault();
    
    // Enforce completion of required tasks before allowing certificate issuance
    if (certEditForm.isIssued && !hasCompletedRequiredTasks) {
      alert(`Cannot issue certificate yet. Intern has only completed ${approvedTasksCount} of ${REQUIRED_TASKS_THRESHOLD} required tasks. Please approve their deliverables first in the Evaluator Review Drawer.`);
      setCertEditForm(prev => ({ ...prev, isIssued: false }));
      return;
    }

    setCustomCertDetails(certEditForm);
    
    // Save per recipient
    const targetId = certEditForm.rollNumber || selectedRecipientId || session?.id || 'default';
    try {
      localStorage.setItem(`lumixora_custom_cert_details_${targetId}`, JSON.stringify(certEditForm));
      localStorage.setItem('lumixora_custom_cert_details_global', JSON.stringify(certEditForm));

      if (certEditForm.isIssued && hasCompletedRequiredTasks) {
        const certId = certEditForm.certId || `LMX-INT-2026-${targetId.replace(/[^a-zA-Z0-9]/g, '')}`;
        const registry = {
          ...issuedCertificates,
          [targetId]: { isIssued: true, issuedAt: new Date().toLocaleDateString('en-GB'), certId },
          [certId]: { isIssued: true, issuedAt: new Date().toLocaleDateString('en-GB'), certId }
        };
        setIssuedCertificates(registry);
        localStorage.setItem('lumixora_issued_certificates', JSON.stringify(registry));
      }
    } catch (_) {}

    setCertEditModalOpen(false);
  };"""

if old_save in code:
    code = code.replace(old_save, new_save)
    print("handleSaveCertDetails replaced")
else:
    print("WARNING: handleSaveCertDetails not matched exactly, looking with regex")

# 2. Add completion calculations and issuance handlers after isFounder
search_after_founder = """  // Check if active session belongs to Founder Shaik Sowban
  const isFounder = useMemo(() => {
    return isInternPortalFounder(session?.email) || isInternPortalFounder(session?.id) || session?.isFounder === true;
  }, [session]);"""

insert_logic = """  // Check if active session belongs to Founder Shaik Sowban
  const isFounder = useMemo(() => {
    return isInternPortalFounder(session?.email) || isInternPortalFounder(session?.id) || session?.isFounder === true;
  }, [session]);

  // Current intern evaluation & sprint deliverable completion metrics
  const currentInternId = session?.id || 'LMX-B01-1726';
  const REQUIRED_TASKS_THRESHOLD = 2;

  // A task is completed when it has been submitted and approved or scored >= 70 by Founder
  const approvedTasksCount = useMemo(() => {
    return submissions.filter(s => s.status === 'approved' || (s.score && Number(s.score) >= 70)).length;
  }, [submissions]);

  const hasCompletedRequiredTasks = approvedTasksCount >= REQUIRED_TASKS_THRESHOLD;

  // Verification if certificate is officially issued by Founder
  const isCertOfficiallyIssued = useMemo(() => {
    const certId = customCertDetails?.certId;
    return Boolean(
      issuedCertificates[currentInternId]?.isIssued ||
      (certId && issuedCertificates[certId]?.isIssued) ||
      (customCertDetails?.isIssued && hasCompletedRequiredTasks)
    );
  }, [issuedCertificates, currentInternId, customCertDetails?.certId, customCertDetails?.isIssued, hasCompletedRequiredTasks]);

  // Founder actions to officially issue or revoke certificate
  const handleIssueCertificate = () => {
    if (!hasCompletedRequiredTasks) {
      alert(`Cannot issue certificate yet. Intern has only completed ${approvedTasksCount} of ${REQUIRED_TASKS_THRESHOLD} required tasks. Please approve their deliverables first in the Evaluator Review Drawer.`);
      return;
    }
    const targetId = customCertDetails?.rollNumber || currentInternId;
    const certId = customCertDetails?.certId || `LMX-INT-2026-${targetId.replace(/[^a-zA-Z0-9]/g, '')}`;
    const issueRecord = {
      isIssued: true,
      issuedAt: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
      certId: certId,
      internName: customCertDetails?.studentName || session?.name,
      approvedTasksCount,
      issuedBy: 'Shaik Sowban (Founder, CEO & Tech Lead)'
    };

    const updated = {
      ...issuedCertificates,
      [targetId]: issueRecord,
      [certId]: issueRecord
    };
    setIssuedCertificates(updated);
    try {
      localStorage.setItem('lumixora_issued_certificates', JSON.stringify(updated));
      const updatedDetails = { ...customCertDetails, isIssued: true, certId };
      setCustomCertDetails(updatedDetails);
      localStorage.setItem(`lumixora_custom_cert_details_${targetId}`, JSON.stringify(updatedDetails));
      localStorage.setItem('lumixora_custom_cert_details_global', JSON.stringify(updatedDetails));
    } catch (_) {}
  };

  const handleRevokeCertificate = () => {
    if (window.confirm('Revoke this issued certificate back to locked status?')) {
      const targetId = customCertDetails?.rollNumber || currentInternId;
      const certId = customCertDetails?.certId;
      const updated = { ...issuedCertificates };
      delete updated[targetId];
      if (certId) delete updated[certId];
      setIssuedCertificates(updated);
      try {
        localStorage.setItem('lumixora_issued_certificates', JSON.stringify(updated));
        const updatedDetails = { ...customCertDetails, isIssued: false };
        setCustomCertDetails(updatedDetails);
        localStorage.setItem(`lumixora_custom_cert_details_${targetId}`, JSON.stringify(updatedDetails));
        localStorage.setItem('lumixora_custom_cert_details_global', JSON.stringify(updatedDetails));
      } catch (_) {}
    }
  };"""

if search_after_founder in code:
    code = code.replace(search_after_founder, insert_logic)
    print("inserted logic after isFounder")
else:
    print("WARNING: isFounder block not found")

with open(file_path, "w", encoding="utf-8") as f:
    f.write(code)

print("Script step 1 finished")
