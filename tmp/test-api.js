const SPRING_BOOT_URL = 'http://localhost:8080/api';

async function testStatus(status) {
  try {
    const url = `${SPRING_BOOT_URL}/admin/orders/all?page=0&size=1${status ? '&status=' + status : ''}`;
    console.log(`Testing URL: ${url}`);
    const res = await fetch(url);
    if (!res.ok) {
      console.log(`Status ${status || 'all'} failed: ${res.status}`);
      return null;
    }
    const data = await res.json();
    console.log(`Status ${status || 'all'} - totalOrders: ${data.totalOrders ?? 'N/A'}, content length: ${data.orders?.length ?? data.length ?? 0}`);
    return data.totalOrders;
  } catch (e) {
    console.error(e);
    return null;
  }
}

async function run() {
  await testStatus();
  await testStatus('pending');
  await testStatus('shipped');
  await testStatus('completed');
}

run();
