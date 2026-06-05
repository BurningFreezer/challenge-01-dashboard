/**
 * fetch-workorders.js
 * 
 * Node.js script to authenticate with the CriticalAsset GraphQL API
 * and fetch all work orders for 100 Trinity Place.
 * 
 * Usage:
 *   export CA_CLIENT_ID="ca_da9a38ca18af0b778293d7a2416774c0"
 *   export CA_CLIENT_SECRET="<your-secret>"
 *   node fetch-workorders.js
 */

const API_URL = 'https://100trinity.stg.criticalasset.com/api';

const CLIENT_ID = process.env.CA_CLIENT_ID || 'ca_da9a38ca18af0b778293d7a2416774c0';
const CLIENT_SECRET = process.env.CA_CLIENT_SECRET;

if (!CLIENT_SECRET) {
  console.error('ERROR: Set CA_CLIENT_SECRET environment variable');
  process.exit(1);
}

async function getToken() {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: `mutation ApplicationToken($input: ApplicationClientCredentialsInput!) {
        applicationClientCredentialsToken(input: $input) {
          accessToken
          tokenType
          expiresIn
          scope
        }
      }`,
      variables: {
        input: {
          clientId: CLIENT_ID,
          clientSecret: CLIENT_SECRET,
          scope: 'workorders.read assets.read locations.read'
        }
      }
    })
  });
  const data = await res.json();
  if (data.errors) {
    console.error('Auth failed:', JSON.stringify(data.errors, null, 2));
    process.exit(1);
  }
  return data.data.applicationClientCredentialsToken.accessToken;
}

async function fetchWorkOrders(token) {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      query: `query {
        workOrders {
          nodes {
            id
            title
            description
            severity
            executionPriority
            workOrderType
            workOrderServiceCategory
            startDate
            endDate
            locationAddress
            workOrderStage { id name }
            workOrderAssignments { id assignmentType userIds }
          }
          totalCount
        }
      }`
    })
  });
  const data = await res.json();
  if (data.errors) {
    console.error('Query failed:', JSON.stringify(data.errors, null, 2));
    process.exit(1);
  }
  return data.data.workOrders;
}

async function main() {
  console.log('🔐 Authenticating with CriticalAsset API...');
  const token = await getToken();
  console.log('✅ Token acquired\n');

  console.log('📋 Fetching work orders...');
  const result = await fetchWorkOrders(token);
  
  console.log(`✅ Retrieved ${result.totalCount} work orders\n`);
  console.log('=' .repeat(60));
  
  for (const wo of result.nodes) {
    const endMs = parseInt(wo.endDate);
    const dueDate = new Date(endMs).toLocaleDateString('en-US', { 
      weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' 
    });
    
    console.log(`\n📌 ${wo.title}`);
    console.log(`   Severity: ${wo.severity.toUpperCase()} | Priority: ${wo.executionPriority.toUpperCase()}`);
    console.log(`   Category: ${wo.workOrderServiceCategory} | Type: ${wo.workOrderType}`);
    console.log(`   Location: ${wo.locationAddress}`);
    console.log(`   Stage: ${wo.workOrderStage.name} | Due: ${dueDate}`);
    console.log(`   Description: ${wo.description.substring(0, 120)}...`);
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('\n✅ Done. Data can be piped to dashboard via JSON output.');
  
  // Also write raw JSON
  const fs = await import('fs');
  fs.writeFileSync('workorders.json', JSON.stringify(result, null, 2));
  console.log('📁 Saved raw data to workorders.json');
}

main().catch(e => { console.error(e); process.exit(1); });
