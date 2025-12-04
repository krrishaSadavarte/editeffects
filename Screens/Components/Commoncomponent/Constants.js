// constants.js

  const Fonts = {
    Regular: 'Inter-Regular',
    Medium: 'Inter-Medium',
    Semibold: 'Inter-SemiBold',
    Bold: 'Inter-Bold',
  };
  
  const Colors = {
    appcolor:'black',
    buttonbgcolor:'black',
    btntext:'white',
    PLACEHOLDER: '#999999',
    ICON:'white',
    text:'white',
    white:'#fff',
    listtext:'#444',
    inputtextbgc:'#fff',
  };
  
  const BASE_URL = 'https://editeffectdev.editeffects.in/api/'; // developement
  // const BASE_URL = 'https://crm.editeffects.in/api/'; //production
  
  const API = {
    BASE_URL,

    login: `${BASE_URL}login.php`,

    add_expense: `${BASE_URL}expense/add_expense.php`,
    delete_expense: `${BASE_URL}expense/delete_expense.php`,
    update_expense: `${BASE_URL}expense/update_expense.php`,
    list_expense: `${BASE_URL}expense/list_expense.php`,

    list_couple_name: `${BASE_URL}list_couple_category_wise.php`,
    
    add_staff_work: `${BASE_URL}staff_work/add_staff_work.php`,
    list_staff_work: `${BASE_URL}staff_work/list_staff_work.php`,
    delete_staff_work: `${BASE_URL}staff_work/delete_staff_work.php`,
    update_staff_work: `${BASE_URL}staff_work/update_staff_work.php`,
    update_staff_work_status: `${BASE_URL}staff_work/update_staff_work_status.php`,


    add_studio: `${BASE_URL}studio/add_studio.php`,
    list_studio: `${BASE_URL}studio/list_studio.php`,
    delete_studio: `${BASE_URL}studio/delete_studio.php`,
    update_studio: `${BASE_URL}studio/update_studio.php`,
    update_studio_status: `${BASE_URL}studio/update_studio_status.php`, 


    list_staff: `${BASE_URL}staff/list_staff.php`,
    add_staff: `${BASE_URL}staff/add_staff.php`,
    update_staff: `${BASE_URL}staff/update_staff.php`,
    update_staff_status: `${BASE_URL}staff/update_staff_status.php`,
    delete_staff: `${BASE_URL}staff/delete_staff.php`,
    detail_staff: `${BASE_URL}staff/detail_staff.php`,
    

    list_MWT: `${BASE_URL}work_type/list_work_type.php`,
    add_MWT: `${BASE_URL}work_type/add_work_type.php`,
    delete_MWT: `${BASE_URL}work_type/delete_work_type.php`,
    update_MWT: `${BASE_URL}work_type/update_work_type.php`,
    update_MWT_status: `${BASE_URL}work_type/update_worktype_status.php`,


    add_salary_type: `${BASE_URL}staff_salary_type/add_salary_type.php`,
    list_salary_type: `${BASE_URL}staff_salary_type/list_salary_type.php`,
    update_salary_type: `${BASE_URL}staff_salary_type/update_salary_type.php`,


    add_studio_job: `${BASE_URL}studio_job/add_studio_job.php`,
    list_studio_job: `${BASE_URL}studio_job/list_studio_job.php`,
    delete_studio_job: `${BASE_URL}studio_job/delete_studio_job.php`,
    update_studio_job: `${BASE_URL}studio_job/update_studio_job.php`,
    update_studio_job_status: `${BASE_URL}studio_job/update_studio_job_status.php`,


    staff_report: `${BASE_URL}report_card/staff_report.php`,
    job_report: `${BASE_URL}report_card/job_report.php`,
    month_report: `${BASE_URL}report_card/month_report.php`,


    list_staff_salary: `${BASE_URL}salary_payment/salary_payment_list.php`,
    detail_staff_salary: `${BASE_URL}salary_payment/salary_payment_detail.php`,
    add_single_package: `${BASE_URL}package/add_single_package.php`,
    update_single_package: `${BASE_URL}package/update_single_package.php`,
    delete_single_package: `${BASE_URL}package/delete_single_package.php`,


    list_salary: `${BASE_URL}salary_entry/list_salary_entry.php`,
    add_salary: `${BASE_URL}salary_entry/add_salary_entry.php`,
    update_salary: `${BASE_URL}salary_entry/update_salary_entry.php`,
    delete_salary: `${BASE_URL}salary_entry/delete_salary_entry.php`,


    list_job_payment: `${BASE_URL}job_payment/list_job_payment.php`,
    detail_job_payment: `${BASE_URL}job_payment/job_payment_detail.php`,
    add_job_payment: `${BASE_URL}job_payment/add_job_amount.php`,
    update_job_payment: `${BASE_URL}job_payment/update_job_amount.php`,

    list_payment: `${BASE_URL}payment_entry/list_payment_entry.php`,
    add_payment: `${BASE_URL}payment_entry/add_payment_entry.php`,
    delete_payment: `${BASE_URL}payment_entry/delete_payment_entry.php`,
    update_payment: `${BASE_URL}payment_entry/update_payment_entry.php`,
  };
  
  export { Fonts, Colors, API };