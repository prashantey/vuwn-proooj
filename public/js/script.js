document.addEventListener('DOMContentLoaded', () => {
    const stateSelect = document.getElementById('state');
    const districtSelect = document.getElementById('district');
    const citySelect = document.getElementById('city');
    const wardSelect = document.getElementById('Ward');

    fetch('/locations')
      .then(response => response.json())
      .then(locations => {
        // Populate states
        const states = Object.keys(locations);
        states.forEach(state => {
          const option = document.createElement('option');
          option.value = state;
          option.textContent = state;
          stateSelect.appendChild(option);
        });

        // When state changes
        stateSelect.addEventListener('change', () => {
          districtSelect.innerHTML = '<option value="">Select District</option>';
          citySelect.innerHTML = '<option value="">Select City</option>';
          wardSelect.innerHTML = '<option value="">Select Ward</option>';

          const districts = Object.keys(locations[stateSelect.value] || {});
          districts.forEach(district => {
            const option = document.createElement('option');
            option.value = district;
            option.textContent = district;
            districtSelect.appendChild(option);
          });
        });

        // When district changes
        districtSelect.addEventListener('change', () => {
          citySelect.innerHTML = '<option value="">Select City</option>';
          wardSelect.innerHTML = '<option value="">Select Ward</option>';

          const cities = Object.keys(locations[stateSelect.value][districtSelect.value] || {});
          cities.forEach(city => {
            const option = document.createElement('option');
            option.value = city;
            option.textContent = city;
            citySelect.appendChild(option);
          });
        });

        // When city changes, populate wards
        citySelect.addEventListener('change', () => {
          wardSelect.innerHTML = '<option value="">Select Ward</option>';
          const wards = locations[stateSelect.value][districtSelect.value][citySelect.value] || [];
          wards.forEach(ward => {
            const option = document.createElement('option');
            option.value = ward;
            option.textContent = ward;
            wardSelect.appendChild(option);
          });
        });
      });
});
