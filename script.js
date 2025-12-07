$(document).ready(function() {
    // Initialize the application
    initApplication();
    
    // Auto-save form data as user types
    let autoSaveTimeout;
    
    function initApplication() {
        console.log('Client-Side Registration System Initialized');
        
        // Initialize counters
        updateStorageCount();
        updateStorageUsed();
        
        // Load any previously saved form data
        loadSavedFormData();
        
        // Initialize event listeners
        initForm();
        initPreview();
        initButtonAnimations();
        initFormValidation();
        initModals();
        initDataViewer();
        
        // Setup auto-save
        setupAutoSave();
        
        // Setup floating particles
        setupFloatingParticles();
        
        // Add event delegation for dynamically created elements
        setupEventDelegation();
    }
    
    // FORM HANDLING FUNCTIONS
    function initForm() {
        // Add floating labels effect
        $('.input-with-icon input, .input-with-icon select').each(function() {
            if ($(this).val()) {
                $(this).parent().addClass('has-value');
            }
        });
        
        // Input focus effects
        $('.input-with-icon input, .input-with-icon select').on('focus', function() {
            $(this).parent().addClass('focused');
            $(this).closest('.input-group').removeClass('error');
        }).on('blur', function() {
            $(this).parent().removeClass('focused');
            if ($(this).val()) {
                $(this).parent().addClass('has-value');
            } else {
                $(this).parent().removeClass('has-value');
            }
        });
    }
    
    function initFormValidation() {
        // Real-time validation
        $('input[required], select[required]').on('blur', function() {
            validateField($(this));
        });
        
        // Email validation
        $('#email').on('blur', function() {
            const email = $(this).val();
            if (email && !isValidEmail(email)) {
                showFieldError($(this), 'Please enter a valid email address');
            }
        });
        
        // Phone validation
        $('#phone').on('blur', function() {
            const phone = $(this).val();
            if (phone && !isValidPhone(phone)) {
                showFieldError($(this), 'Please enter a valid phone number');
            }
        });
    }
    
    function validateField(field) {
        const value = field.val();
        const errorDiv = field.closest('.input-group').find('.error-message');
        
        if (!value) {
            showFieldError(field, 'This field is required');
            return false;
        }
        
        // Clear any existing error
        field.closest('.input-group').removeClass('error');
        errorDiv.text('').css('opacity', '0');
        
        // Add success animation
        const validationIcon = field.siblings('.validation-icon');
        validationIcon.css({
            'color': '#4cc9f0',
            'transform': 'translateY(-50%) scale(1.2)'
        });
        
        setTimeout(() => {
            validationIcon.css('transform', 'translateY(-50%) scale(1)');
        }, 300);
        
        return true;
    }
    
    function showFieldError(field, message) {
        const inputGroup = field.closest('.input-group');
        const errorDiv = inputGroup.find('.error-message');
        
        inputGroup.addClass('error');
        errorDiv.text(message).css('opacity', '1');
        
        // Shake animation
        field.css('animation', 'none');
        setTimeout(() => {
            field.css('animation', 'shake 0.5s ease-in-out');
        }, 10);
        
        // Error icon animation
        const validationIcon = field.siblings('.validation-icon');
        validationIcon.css({
            'color': '#f72585',
            'transform': 'translateY(-50%) scale(1.2)'
        });
        
        setTimeout(() => {
            validationIcon.css('transform', 'translateY(-50%) scale(1)');
        }, 300);
    }
    
   function validateForm() {
    let isValid = true;
    
    // Validate all required fields
    $('input[required], select[required]').each(function() {
        if (!validateField($(this))) {
            isValid = false;
            
            // Scroll to first error
            if (isValid === false) {
                $('html, body').animate({
                    scrollTop: $(this).offset().top - 100
                }, 500);
                return false; // break the loop
            }
        }
    });
    
    // Validate terms - SHOW POPUP ALERT
    if (!$('#terms').is(':checked')) {
        // Show popup alert message
        Swal.fire({
            title: 'Terms & Conditions Required',
            html: '<div style="text-align: center;">' +
                  '<i class="fas fa-exclamation-triangle" style="font-size: 3rem; color: #ff9e00; margin-bottom: 15px;"></i>' +
                  '<p style="font-size: 1.1rem; color: #666; margin-bottom: 20px;">' +
                  'You must agree to the Terms & Conditions and Privacy Policy to continue with your registration.' +
                  '</p>' +
                  '</div>',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#4361ee',
            cancelButtonColor: '#6c757d',
            confirmButtonText: '<i class="fas fa-file-contract"></i> View Terms',
            cancelButtonText: 'Cancel',
            allowOutsideClick: false,
            allowEscapeKey: false
        }).then((result) => {
            if (result.isConfirmed) {
                // Show terms modal
                $('#termsModal').fadeIn(300);
                
                // Scroll to terms section
                $('html, body').animate({
                    scrollTop: $('#terms').offset().top - 100
                }, 800);
            }
        });
        
        isValid = false;
        
        // Shake the terms checkbox for emphasis
        const checkmark = $('#terms').next().find('.checkmark');
        checkmark.css('animation', 'shake 0.5s ease-in-out');
        
        // Scroll to terms section
        $('html, body').animate({
            scrollTop: $('#terms').offset().top - 100
        }, 500);
    }
    
    // Validate email format
    const email = $('#email').val();
    if (email && !isValidEmail(email)) {
        showFieldError($('#email'), 'Please enter a valid email address');
        isValid = false;
    }
    
    return isValid;
}
    
    // DATA STORAGE FUNCTIONS (LocalStorage)
    function saveRegistration(data) {
        // Generate unique ID
        const registrationId = 'REG' + Date.now() + Math.random().toString(36).substr(2, 9).toUpperCase();
        
        // Get existing registrations or create empty array
        let registrations = JSON.parse(localStorage.getItem('registrations') || '[]');
        
        // Add new registration with timestamp
        const registrationData = {
            id: registrationId,
            ...data,
            timestamp: new Date().toISOString(),
            status: 'registered'
        };
        
        // Add to array
        registrations.push(registrationData);
        
        // Save back to localStorage
        try {
            localStorage.setItem('registrations', JSON.stringify(registrations));
            
            // Save form data for auto-recovery
            saveFormData();
            
            // Update counters
            updateStorageCount();
            updateStorageUsed();
            
            return {
                success: true,
                registrationId: registrationId,
                data: registrationData
            };
        } catch (error) {
            console.error('Error saving to localStorage:', error);
            return {
                success: false,
                error: 'Storage limit reached. Please clear some data.'
            };
        }
    }
    
    function getAllRegistrations() {
        return JSON.parse(localStorage.getItem('registrations') || '[]');
    }
    
    function clearAllRegistrations() {
        localStorage.removeItem('registrations');
        localStorage.removeItem('formData'); // Also clear saved form data
        updateStorageCount();
        updateStorageUsed();
        return true;
    }
    
    function exportRegistrations() {
        const registrations = getAllRegistrations();
        const dataStr = JSON.stringify(registrations, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = 'registrations_' + new Date().toISOString().split('T')[0] + '.json';
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
        
        return registrations.length;
    }
    
    // AUTO-SAVE FUNCTIONS
    function setupAutoSave() {
        // Save form data on input
        $('input, select, textarea').on('input change', function() {
            clearTimeout(autoSaveTimeout);
            autoSaveTimeout = setTimeout(saveFormData, 1000); // Save after 1 second of inactivity
        });
    }
    
    function saveFormData() {
        const formData = {
            firstName: $('#firstName').val(),
            lastName: $('#lastName').val(),
            email: $('#email').val(),
            phone: $('#phone').val(),
            dob: $('#dob').val(),
            country: $('#country').val(),
            occupation: $('#occupation').val(),
            source: $('#source').val(),
            terms: $('#terms').is(':checked')
        };
        
        localStorage.setItem('formData', JSON.stringify(formData));
        
        // Update preview
        updatePreview();
    }
    
    function loadSavedFormData() {
        const savedData = JSON.parse(localStorage.getItem('formData') || '{}');
        
        if (Object.keys(savedData).length > 0) {
            $('#firstName').val(savedData.firstName || '');
            $('#lastName').val(savedData.lastName || '');
            $('#email').val(savedData.email || '');
            $('#phone').val(savedData.phone || '');
            $('#dob').val(savedData.dob || '');
            $('#country').val(savedData.country || '');
            $('#occupation').val(savedData.occupation || '');
            $('#source').val(savedData.source || '');
            $('#terms').prop('checked', savedData.terms || false);
            
            // Update form states
            $('input, select').each(function() {
                if ($(this).val()) {
                    $(this).parent().addClass('has-value');
                }
            });
            
            // Update preview
            updatePreview();
            
            showToast('Form Restored', 'Your previous form data has been restored', 'info');
        }
    }
    
    // PREVIEW FUNCTIONS
    function initPreview() {
        const previewElements = {
            'firstName': 'previewName',
            'lastName': 'previewName',
            'email': 'previewEmail',
            'country': 'previewCountry',
            'occupation': 'previewOccupation'
        };
        
        // Update preview on input
        $('input, select').on('input change', function() {
            const id = $(this).attr('id');
            if (previewElements[id]) {
                updatePreview();
            }
        });
    }
    
    function updatePreview() {
        const firstName = $('#firstName').val() || '';
        const lastName = $('#lastName').val() || '';
        const fullName = `${firstName} ${lastName}`.trim();
        
        $('#previewName')
            .text(fullName || 'Not provided')
            .addClass('updated')
            .on('animationend', function() {
                $(this).removeClass('updated');
            });
        
        $('#previewEmail')
            .text($('#email').val() || 'Not provided')
            .addClass('updated');
        
        const country = $('#country').val() ? $(`#country option:selected`).text() : 'Not selected';
        $('#previewCountry')
            .text(country)
            .addClass('updated');
        
        $('#previewOccupation')
            .text($('#occupation').val() || 'Not provided')
            .addClass('updated');
    }
    
    // BUTTON ANIMATIONS - FIXED: Changed to use click() instead of hover() for form buttons
    function initButtonAnimations() {
        // Submit button - Click handler (FIXED)
        $('#submitBtn').on('click', function(e) {
            e.preventDefault();
            
            // Click animation
            $(this).css({
                'transform': 'scale(0.95)',
                'box-shadow': '0 0 40px rgba(67, 97, 238, 1)'
            });
            
            setTimeout(() => {
                $(this).css('transform', 'scale(1)');
            }, 150);
            
            // Validate and submit
            if (validateForm()) {
                processRegistration();
            }
        }).hover(
            function() {
                $(this).css({
                    'box-shadow': '0 0 30px rgba(67, 97, 238, 0.8)',
                    'transform': 'translateY(-5px) scale(1.05)'
                });
                createRippleEffect($(this), 'rgba(255, 255, 255, 0.4)');
            },
            function() {
                $(this).css({
                    'box-shadow': '0 5px 20px rgba(67, 97, 238, 0.3)',
                    'transform': 'translateY(0) scale(1)'
                });
            }
        );
        
        // Reset button - Click handler (FIXED)
        $('#resetBtn').on('click', function(e) {
            e.preventDefault();
            
            // Click animation
            $(this).css('transform', 'scale(0.95)');
            
            setTimeout(() => {
                $(this).css('transform', 'scale(1)');
                
                // Clear form
                $('#registrationForm')[0].reset();
                localStorage.removeItem('formData');
                
                // Reset preview
                $('.preview-value').each(function() {
                    const defaultText = $(this).attr('id') === 'previewCountry' ? 
                        'Not selected' : 'Not provided';
                    $(this).text(defaultText);
                });
                
                // Show toast
                showToast('Form Reset', 'All fields have been cleared successfully.', 'success');
            }, 150);
        }).hover(
            function() {
                $(this).css({
                    'border-color': '#4361ee',
                    'color': '#4361ee',
                    'transform': 'translateY(-3px)',
                    'box-shadow': '0 10px 25px rgba(108, 117, 125, 0.3)'
                });
                createRippleEffect($(this), 'rgba(67, 97, 238, 0.1)');
            },
            function() {
                $(this).css({
                    'border-color': '#e9ecef',
                    'color': '#1a1a2e',
                    'transform': 'translateY(0)',
                    'box-shadow': '0 5px 20px rgba(0, 0, 0, 0.1)'
                });
            }
        );
        
        // View Data button - Click handler (FIXED)
        $('#viewDataBtn').on('click', function(e) {
            e.preventDefault();
            
            $(this).css('transform', 'scale(0.95)');
            setTimeout(() => {
                $(this).css('transform', 'scale(1)');
                showDataModal();
            }, 150);
        }).hover(
            function() {
                $(this).css({
                    'transform': 'translateY(-3px)',
                    'box-shadow': '0 10px 25px rgba(255, 193, 7, 0.3)'
                });
                createRippleEffect($(this), 'rgba(255, 193, 7, 0.1)');
            },
            function() {
                $(this).css({
                    'transform': 'translateY(0)',
                    'box-shadow': '0 5px 20px rgba(0, 0, 0, 0.1)'
                });
            }
        );
        
        // Terms checkbox animation
        $('#terms').on('change', function() {
            const checkmark = $(this).next().find('.checkmark');
            if ($(this).is(':checked')) {
                checkmark.css({
                    'transform': 'scale(1.1)',
                    'box-shadow': '0 0 15px rgba(67, 97, 238, 0.5)'
                });
                
                setTimeout(() => {
                    checkmark.css({
                        'transform': 'scale(1)',
                        'box-shadow': 'none'
                    });
                }, 200);
            }
        });
        
        // Create ripple effect for buttons
        function createRippleEffect(button, color) {
            button.css('position', 'relative');
            button.append('<div class="ripple"></div>');
            
            const ripple = button.find('.ripple');
            const diameter = Math.max(button.outerWidth(), button.outerHeight());
            const radius = diameter / 2;
            
            ripple.css({
                width: diameter,
                height: diameter,
                background: color,
                borderRadius: '50%',
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%) scale(0)',
                animation: 'ripple-animation 0.6s ease-out'
            });
            
            ripple.on('animationend', function() {
                $(this).remove();
            });
        }
    }
    
    // MODAL FUNCTIONS
    function initModals() {
        // Terms modal
        $('#showTerms').on('click', function(e) {
            e.preventDefault();
            $('#termsModal').fadeIn(300);
        });
        
        $('#closeTermsModal').on('click', function() {
            $('#termsModal').fadeOut(300);
        });
        
        $('#showPrivacy').on('click', function(e) {
            e.preventDefault();
            $('#termsModal').fadeIn(300);
        });
        
        // Close modals on outside click
        $('.modal-overlay').on('click', function(e) {
            if (e.target === this) {
                $(this).fadeOut(300);
            }
        });
    }
    
    function showLoadingModal() {
        $('#loadingModal').fadeIn(300);
        $('.progress-fill').css('width', '100%');
    }
    
    function hideLoadingModal() {
        $('#loadingModal').fadeOut(300);
        $('.progress-fill').css('width', '0%');
    }
    
    // DATA VIEWER FUNCTIONS - FIXED: Proper event delegation
    function initDataViewer() {
        // Close modal button
        $('#closeDataModal').on('click', function() {
            $('#dataModal').fadeOut(300);
        });
        
        // Export data button
        $('#exportData').on('click', function() {
            const count = exportRegistrations();
            showToast('Data Exported', `${count} registrations exported as JSON`, 'success');
        });
        
        // Clear all data button
        $('#clearAllData').on('click', function() {
            if (confirm('Are you sure you want to clear ALL stored registrations? This cannot be undone.')) {
                clearAllRegistrations();
                updateDataList();
                showToast('Data Cleared', 'All stored registrations have been removed', 'warning');
            }
        });
    }
    
    // FIXED: Event delegation for dynamically created buttons
    function setupEventDelegation() {
        // Handle delete buttons in data list
        $(document).on('click', '.btn-delete-item', function() {
            const id = $(this).data('id');
            deleteRegistration(id);
        });
        
        // Handle view details buttons in data list
        $(document).on('click', '.btn-view-details', function() {
            const index = $(this).data('index');
            viewRegistrationDetails(index);
        });
        
        // Handle close buttons in dynamically created detail modals
        $(document).on('click', '.details-modal .close-modal', function() {
            $('.details-modal').remove();
        });
        
        // Handle click outside detail modals
        $(document).on('click', '.details-modal', function(e) {
            if (e.target === this) {
                $(this).remove();
            }
        });
    }
    
    function showDataModal() {
        updateDataList();
        $('#dataModal').fadeIn(300);
    }
    
    function updateDataList() {
        const registrations = getAllRegistrations();
        const dataList = $('#dataList');
        
        if (registrations.length === 0) {
            dataList.html(`
                <div class="empty-state">
                    <i class="fas fa-database"></i>
                    <h4>No Registrations Yet</h4>
                    <p>Submit a registration form to see data here</p>
                </div>
            `);
            return;
        }
        
        let html = '';
        registrations.forEach((reg, index) => {
            html += `
                <div class="data-item" data-id="${reg.id}">
                    <div class="data-item-header">
                        <span class="data-id">${reg.id}</span>
                        <span class="data-date">${formatDate(reg.timestamp)}</span>
                    </div>
                    <div class="data-item-body">
                        <div class="data-field">
                            <strong>Name:</strong> ${reg.firstName} ${reg.lastName}
                        </div>
                        <div class="data-field">
                            <strong>Email:</strong> ${reg.email}
                        </div>
                        <div class="data-field">
                            <strong>Country:</strong> ${getCountryName(reg.country)}
                        </div>
                    </div>
                    <div class="data-item-actions">
                        <button class="btn-view-details" data-index="${index}">
                            <i class="fas fa-eye"></i> View Details
                        </button>
                        <button class="btn-delete-item" data-id="${reg.id}">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </div>
            `;
        });
        
        dataList.html(html);
    }
    
    function deleteRegistration(id) {
        let registrations = getAllRegistrations();
        registrations = registrations.filter(reg => reg.id !== id);
        localStorage.setItem('registrations', JSON.stringify(registrations));
        
        updateDataList();
        updateStorageCount();
        updateStorageUsed();
        
        showToast('Registration Deleted', 'The registration has been removed', 'info');
    }
    
    function viewRegistrationDetails(index) {
        const registrations = getAllRegistrations();
        const reg = registrations[index];
        
        if (!reg) return;
        
        // Remove any existing detail modal
        $('.details-modal').remove();
        
        // Create details modal
        const modalHtml = `
            <div class="modal-overlay details-modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3><i class="fas fa-id-card"></i> Registration Details</h3>
                        <button class="close-modal">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div class="detail-card">
                            <div class="detail-section">
                                <h4><i class="fas fa-user"></i> Personal Information</h4>
                                <div class="detail-grid">
                                    <div class="detail-item">
                                        <strong>Registration ID:</strong> ${reg.id}
                                    </div>
                                    <div class="detail-item">
                                        <strong>Full Name:</strong> ${reg.firstName} ${reg.lastName}
                                    </div>
                                    <div class="detail-item">
                                        <strong>Email:</strong> ${reg.email}
                                    </div>
                                    <div class="detail-item">
                                        <strong>Phone:</strong> ${reg.phone}
                                    </div>
                                    <div class="detail-item">
                                        <strong>Date of Birth:</strong> ${formatDate(reg.dob)}
                                    </div>
                                </div>
                            </div>
                            
                            <div class="detail-section">
                                <h4><i class="fas fa-info-circle"></i> Additional Information</h4>
                                <div class="detail-grid">
                                    <div class="detail-item">
                                        <strong>Country:</strong> ${getCountryName(reg.country)}
                                    </div>
                                    <div class="detail-item">
                                        <strong>Occupation:</strong> ${reg.occupation}
                                    </div>
                                    <div class="detail-item">
                                        <strong>Source:</strong> ${reg.source || 'Not specified'}
                                    </div>
                                    <div class="detail-item">
                                        <strong>Registration Date:</strong> ${formatDate(reg.timestamp, true)}
                                    </div>
                                    <div class="detail-item">
                                        <strong>Status:</strong> <span class="status-badge">${reg.status}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        $('body').append(modalHtml);
    }
    
    // STORAGE MONITORING
    function updateStorageCount() {
        const registrations = getAllRegistrations();
        $('#storageCount').text(registrations.length);
    }
    
    function updateStorageUsed() {
        try {
            let total = 0;
            for (let key in localStorage) {
                if (localStorage.hasOwnProperty(key)) {
                    total += localStorage[key].length * 2; // Approximate bytes
                }
            }
            
            const usedPercentage = (total / (5 * 1024 * 1024)) * 100; // 5MB limit for localStorage
            $('#storageUsed').text(usedPercentage.toFixed(1) + '%');
            
            // Change color based on usage
            const storageUsedElement = $('#storageUsed');
            if (usedPercentage > 80) {
                storageUsedElement.css('color', '#f72585');
            } else if (usedPercentage > 50) {
                storageUsedElement.css('color', '#ff9e00');
            } else {
                storageUsedElement.css('color', '#4cc9f0');
            }
        } catch (error) {
            console.error('Error calculating storage:', error);
        }
    }
    
    // PROCESS REGISTRATION
    function processRegistration() {
        showLoadingModal();
        
        // Collect form data
        const formData = {
            firstName: $('#firstName').val(),
            lastName: $('#lastName').val(),
            email: $('#email').val(),
            phone: $('#phone').val(),
            dob: $('#dob').val(),
            country: $('#country').val(),
            occupation: $('#occupation').val(),
            source: $('#source').val()
        };
        
        // Simulate processing delay
        setTimeout(() => {
            // Save to localStorage
            const result = saveRegistration(formData);
            
            if (result.success) {
                // Update progress steps
                $('.step').removeClass('active');
                $('.step:nth-child(3)').addClass('active');
                
                // Show success animation
                $('.loader-container h3').text('Registration Successful!');
                $('.loader-container p').text('Data saved locally in your browser');
                
                // Show success icon
                $('.spinner').hide();
                $('.loader-container').prepend(
                    '<i class="fas fa-check-circle success-icon" style="font-size: 4rem; color: #4cc9f0;"></i>'
                );
                
                // Clear form after successful submission
                setTimeout(() => {
                    hideLoadingModal();
                    
                    // Reset form
                    $('#registrationForm')[0].reset();
                    localStorage.removeItem('formData');
                    
                    // Show success toast
                    showToast(
                        'Registration Complete!',
                        `Your data has been saved locally. ID: ${result.registrationId}`,
                        'success'
                    );
                    
                    // Reset spinner for next use
                    setTimeout(() => {
                        $('.spinner').show();
                        $('.loader-container .success-icon').remove();
                        $('.loader-container h3').text('Saving Registration');
                        $('.loader-container p').text('Storing data locally in your browser...');
                    }, 500);
                    
                }, 1500);
                
            } else {
                hideLoadingModal();
                showToast('Registration Failed', result.error, 'error');
            }
        }, 2000); // Simulate 2-second processing time
    }
    
    // UTILITY FUNCTIONS
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
    
    function isValidPhone(phone) {
        const phoneRegex = /^[\+]?[1-9][\d\s\-\(\)\.]{8,}$/;
        return phoneRegex.test(phone);
    }
    
    function formatDate(dateString, includeTime = false) {
        const date = new Date(dateString);
        if (includeTime) {
            return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        }
        return date.toLocaleDateString();
    }
    
    function getCountryName(code) {
        const countries = {
            'US': 'United States',
            'UK': 'United Kingdom',
            'CA': 'Canada',
            'AU': 'Australia',
            'DE': 'Germany',
            'FR': 'France',
            'JP': 'Japan',
            'IN': 'India'
        };
        return countries[code] || code;
    }
    
    function showToast(title, message, type = 'info') {
        // Custom toast implementation
        const toastId = 'toast-' + Date.now();
        const icon = type === 'success' ? 'fas fa-check-circle' : 
                    type === 'error' ? 'fas fa-exclamation-circle' : 
                    type === 'warning' ? 'fas fa-exclamation-triangle' : 
                    'fas fa-info-circle';
        
        const toast = $(`
            <div id="${toastId}" class="toast ${type}">
                <i class="${icon}"></i>
                <div class="toast-content">
                    <h4>${title}</h4>
                    <p>${message}</p>
                </div>
            </div>
        `);
        
        $('#toastContainer').append(toast);
        
        // Show toast with animation
        setTimeout(() => {
            toast.addClass('show');
        }, 100);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            toast.removeClass('show');
            setTimeout(() => {
                toast.remove();
            }, 500);
        }, 5000);
    }
    
    // FLOATING PARTICLES
    function setupFloatingParticles() {
        $(document).on('mousemove', function(e) {
            createFloatingParticle(e.pageX, e.pageY);
        });
        
        // Add CSS for floating particles
        if (!$('#floating-particles-style').length) {
            $('head').append(`
                <style id="floating-particles-style">
                    .floating-particle {
                        position: fixed;
                        pointer-events: none;
                        z-index: 0;
                        animation: float-away 1.5s ease-out forwards;
                    }
                    
                    @keyframes float-away {
                        to {
                            transform: translateY(-100px) rotate(360deg);
                            opacity: 0;
                        }
                    }
                </style>
            `);
        }
    }
    
    function createFloatingParticle(x, y) {
        if (Math.random() > 0.8) { // 20% chance to create particle
            const particle = $('<div class="floating-particle"></div>');
            const colors = ['#4361ee', '#7209b7', '#f72585', '#4cc9f0', '#ff9e00'];
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            particle.css({
                position: 'fixed',
                left: x + 'px',
                top: y + 'px',
                width: Math.random() * 6 + 3 + 'px',
                height: Math.random() * 6 + 3 + 'px',
                background: color,
                borderRadius: Math.random() > 0.5 ? '50%' : '2px',
                pointerEvents: 'none',
                zIndex: 0,
                opacity: 0.7,
                transform: `rotate(${Math.random() * 360}deg)`
            });
            
            $('.bg-animation').append(particle);
            
            // Auto remove after animation
            setTimeout(() => {
                particle.remove();
            }, 1500);
        }
    }
    
    // Initialize CSS animations
    if (!$('#custom-styles').length) {
        $('head').append(`
            <style id="custom-styles">
                @keyframes ripple-animation {
                    to {
                        transform: translate(-50%, -50%) scale(4);
                        opacity: 0;
                    }
                }
                
                .ripple {
                    position: absolute;
                    z-index: 1;
                }
                
                .toast {
                    background: white;
                    padding: 20px 25px;
                    border-radius: var(--border-radius);
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
                    display: flex;
                    align-items: center;
                    gap: 15px;
                    min-width: 300px;
                    transform: translateX(400px);
                    opacity: 0;
                    transition: var(--transition);
                    border-left: 4px solid;
                }
                
                .toast.success {
                    border-left-color: #4cc9f0;
                }
                
                .toast.error {
                    border-left-color: #f72585;
                }
                
                .toast.warning {
                    border-left-color: #ff9e00;
                }
                
                .toast.info {
                    border-left-color: #4361ee;
                }
                
                .toast.show {
                    transform: translateX(0);
                    opacity: 1;
                    animation: toastSlideIn 0.5s ease-out;
                }
                
                @keyframes toastSlideIn {
                    from {
                        transform: translateX(400px);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
                
                .data-controls {
                    display: flex;
                    gap: 10px;
                    margin-bottom: 20px;
                }
                
                .btn-small {
                    padding: 8px 16px;
                    font-size: 0.9rem;
                }
                
                .btn-danger {
                    background: linear-gradient(135deg, #f72585, #b5179e);
                    color: white;
                }
                
                .btn-danger:hover {
                    background: linear-gradient(135deg, #e01e74, #9d16a8);
                }
                
                .data-list {
                    max-height: 400px;
                    overflow-y: auto;
                }
                
                .data-item {
                    background: white;
                    border-radius: 10px;
                    padding: 20px;
                    margin-bottom: 15px;
                    border: 1px solid var(--gray-light);
                    transition: var(--transition);
                }
                
                .data-item:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
                }
                
                .data-item-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 15px;
                    padding-bottom: 10px;
                    border-bottom: 1px solid var(--gray-light);
                }
                
                .data-id {
                    font-family: monospace;
                    color: var(--primary);
                    font-weight: 600;
                    font-size: 0.9rem;
                }
                
                .data-date {
                    color: var(--gray);
                    font-size: 0.8rem;
                }
                
                .data-field {
                    margin-bottom: 8px;
                    color: var(--dark);
                }
                
                .data-field strong {
                    color: var(--gray);
                    margin-right: 8px;
                }
                
                .data-item-actions {
                    display: flex;
                    gap: 10px;
                    margin-top: 15px;
                }
                
                .btn-view-details, .btn-delete-item {
                    padding: 6px 12px;
                    border: none;
                    border-radius: 6px;
                    font-size: 0.85rem;
                    cursor: pointer;
                    transition: var(--transition);
                }
                
                .btn-view-details {
                    background: var(--primary-light);
                    color: white;
                }
                
                .btn-view-details:hover {
                    background: var(--primary);
                }
                
                .btn-delete-item {
                    background: var(--gray-light);
                    color: var(--danger);
                }
                
                .btn-delete-item:hover {
                    background: var(--danger);
                    color: white;
                }
                
                .empty-state {
                    text-align: center;
                    padding: 40px 20px;
                    color: var(--gray);
                }
                
                .empty-state i {
                    font-size: 3rem;
                    margin-bottom: 15px;
                    color: var(--gray-light);
                }
                
                .preview-stats {
                    display: flex;
                    justify-content: space-between;
                    margin-top: 20px;
                    padding-top: 15px;
                    border-top: 1px solid var(--gray-light);
                    font-size: 0.9rem;
                }
                
                .stat-item {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    color: var(--gray);
                }
                
                .stat-item i {
                    color: var(--primary);
                }
                
                .auto-save-status {
                    color: var(--success);
                    font-weight: 600;
                }
                
                .detail-card {
                    background: var(--gray-light);
                    border-radius: 10px;
                    padding: 20px;
                }
                
                .detail-section {
                    margin-bottom: 25px;
                }
                
                .detail-section h4 {
                    color: var(--dark);
                    margin-bottom: 15px;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }
                
                .detail-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
                    gap: 15px;
                }
                
                .detail-item {
                    background: white;
                    padding: 10px 15px;
                    border-radius: 8px;
                    border-left: 3px solid var(--primary);
                }
                
                .detail-item strong {
                    display: block;
                    color: var(--gray);
                    font-size: 0.85rem;
                    margin-bottom: 5px;
                }
                
                .status-badge {
                    background: var(--success);
                    color: white;
                    padding: 3px 8px;
                    border-radius: 12px;
                    font-size: 0.8rem;
                    font-weight: 600;
                }
            </style>
        `);
    }
});