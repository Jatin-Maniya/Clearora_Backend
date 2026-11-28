import prisma from "./prisma";

interface CustomerInput {
  full_name: string;
  email: string;
  phone: string;
}

interface AddressInput {
  postal_code: string;
  property_type: string;
  address_details?: string;
}

/**
 * Find an existing customer by email (updating name/phone if provided) or create a new one,
 * then create the property address and resolve the requested service.
 */
export async function resolveCustomerAddressAndService(
  customer: CustomerInput,
  address: AddressInput,
  serviceType: string,
  defaultPricingType: string,
  defaultDescription: string
) {
  let dbCustomer = await prisma.customer.findUnique({
    where: { email: customer.email },
  });

  if (!dbCustomer) {
    dbCustomer = await prisma.customer.create({
      data: {
        full_name: customer.full_name,
        email: customer.email,
        phone: customer.phone,
      },
    });
  } else if (
    dbCustomer.full_name !== customer.full_name ||
    dbCustomer.phone !== customer.phone
  ) {
    dbCustomer = await prisma.customer.update({
      where: { id: dbCustomer.id },
      data: {
        full_name: customer.full_name,
        phone: customer.phone,
      },
    });
  }

  const dbAddress = await prisma.address.create({
    data: {
      customer_id: dbCustomer.id,
      postal_code: address.postal_code,
      property_type: address.property_type,
      address_details: address.address_details || address.postal_code,
    },
  });

  let service = await prisma.service.findFirst({
    where: {
      OR: [
        { name: { equals: serviceType, mode: "insensitive" } },
        { slug: serviceType.toLowerCase().replace(/[^a-z0-9]+/g, "-") },
      ],
    },
  });

  if (!service) {
    service = await prisma.service.create({
      data: {
        name: serviceType,
        slug: serviceType.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
        description: defaultDescription,
        base_price: 100,
        pricing_type: defaultPricingType,
      },
    });
  }

  return { dbCustomer, dbAddress, service };
}
