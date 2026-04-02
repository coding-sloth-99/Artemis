import { db } from './index.js';
import { nodes, edges } from './schema.js';
import { sql } from 'drizzle-orm';

async function seed() {
  console.log('🌱 Seeding database...');

  // Clear existing data
  await db.execute(sql`TRUNCATE TABLE notes, edges, nodes CASCADE`);

  // ── People ────────────────────────────────────
  const [sarah] = await db
    .insert(nodes)
    .values({
      type: 'person',
      name: 'Sarah Kim',
      metadata: { title: 'Engineering Manager', email: 'sarah.kim@company.com' },
    })
    .returning();

  const [mike] = await db
    .insert(nodes)
    .values({
      type: 'person',
      name: 'Mike Chen',
      metadata: { title: 'Tech Lead', email: 'mike.chen@company.com' },
    })
    .returning();

  const [john] = await db
    .insert(nodes)
    .values({
      type: 'person',
      name: 'John Doe',
      metadata: { title: 'Software Engineer II', email: 'john.doe@company.com' },
    })
    .returning();

  const [jane] = await db
    .insert(nodes)
    .values({
      type: 'person',
      name: 'Jane Smith',
      metadata: { title: 'UX Designer', email: 'jane.smith@company.com' },
    })
    .returning();

  const [priya] = await db
    .insert(nodes)
    .values({
      type: 'person',
      name: 'Priya Patel',
      metadata: { title: 'Senior Engineer', email: 'priya.patel@company.com' },
    })
    .returning();

  // ── Teams ─────────────────────────────────────
  const [alpha] = await db
    .insert(nodes)
    .values({
      type: 'team',
      name: 'Alpha Squad',
      metadata: { lab: 'Platform Engineering', channel: '#squad-alpha' },
      aliases: ['Team Alpha', 'Alpha Team'],
    })
    .returning();

  const [beta] = await db
    .insert(nodes)
    .values({
      type: 'team',
      name: 'Beta Team',
      metadata: { lab: 'Payments', channel: '#team-beta' },
      aliases: ['Beta Squad', 'Payment Team'],
    })
    .returning();

  // ── Features ──────────────────────────────────
  const [authFeature] = await db
    .insert(nodes)
    .values({
      type: 'feature',
      name: 'User Authentication',
      metadata: { status: 'active', jira_board: 'AUTH' },
    })
    .returning();

  const [checkoutFeature] = await db
    .insert(nodes)
    .values({
      type: 'feature',
      name: 'Checkout Flow',
      metadata: { status: 'active', jira_board: 'CHECKOUT' },
    })
    .returning();

  // ── Skills ────────────────────────────────────
  const [react] = await db
    .insert(nodes)
    .values({ type: 'skill', name: 'React', metadata: { category: 'frontend' } })
    .returning();

  const [nodejs] = await db
    .insert(nodes)
    .values({ type: 'skill', name: 'Node.js', metadata: { category: 'backend' } })
    .returning();

  const [paymentSkill] = await db
    .insert(nodes)
    .values({ type: 'skill', name: 'Payment Systems', metadata: { category: 'domain' } })
    .returning();

  // ── Relationships ─────────────────────────────
  await db.insert(edges).values([
    // Team memberships
    { type: 'member_of', source_id: john.id, target_id: alpha.id, metadata: { role: 'developer', since: '2025-06' } },
    { type: 'member_of', source_id: jane.id, target_id: alpha.id, metadata: { role: 'designer', since: '2025-03' } },
    { type: 'member_of', source_id: mike.id, target_id: alpha.id, metadata: { role: 'lead', since: '2025-01' } },
    { type: 'member_of', source_id: priya.id, target_id: beta.id, metadata: { role: 'developer', since: '2025-01' } },

    // Reporting lines
    { type: 'reports_to_line', source_id: john.id, target_id: sarah.id },
    { type: 'reports_to_line', source_id: jane.id, target_id: sarah.id },
    { type: 'reports_to_line', source_id: priya.id, target_id: sarah.id },
    { type: 'reports_to_feature', source_id: john.id, target_id: mike.id },

    // Skills
    { type: 'expertise_in', source_id: john.id, target_id: react.id, metadata: { level: 'expert' } },
    { type: 'expertise_in', source_id: john.id, target_id: nodejs.id, metadata: { level: 'intermediate' } },
    { type: 'expertise_in', source_id: priya.id, target_id: paymentSkill.id, metadata: { level: 'expert' } },

    // Feature contributions
    { type: 'contributed_to', source_id: alpha.id, target_id: authFeature.id },
    { type: 'contributed_to', source_id: beta.id, target_id: checkoutFeature.id },
  ]);

  console.log('✅ Seed complete: 5 people, 2 teams, 2 features, 3 skills, 13 edges');
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
