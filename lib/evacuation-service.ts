import prisma from './db';

export async function getIncidentsWithEvacuationCenters() {
  // Fetch incidents that have at least one evacuation center linked
  const incidents = await prisma.incident.findMany({
    where: {
      evacuationCenters: {
        some: {},
      },
    },
    include: {
      evacuationCenters: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  // Map to the shape expected by the dashboard
  return incidents.map((incident) => ({
    id: incident.id,
    name: incident.name,
    evacuationCenters: incident.evacuationCenters.map((ec) => ({
      id: ec.id,
      name: ec.name_of_evacuation_center,
      status: ec.evacuation_center_status,
      capacity: ec.capacity,
      address: ec.address,
    })),
    date: incident.createdAt.toISOString().slice(0, 10),
    status: incident.status,
  }));
}
