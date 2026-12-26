import { INestApplication } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { Test } from '@nestjs/testing'
import { DomainEvents } from 'src/core/events/domain-events'
import { AppModule } from 'src/infra/app.module'
import { DatabaseModule } from 'src/infra/database/database.module'
import { PrismaService } from 'src/infra/database/prisma.service'
import request from 'supertest'
import { CourierFactory } from 'tests/factories/make-courier'
import { OrderFactory } from 'tests/factories/make-order'
import { RecipientFactory } from 'tests/factories/make-recipient'

describe('PickUpOrderController (E2E)', () => {
  let app: INestApplication
  let jwtService: JwtService
  let courierFactory: CourierFactory
  let orderFactory: OrderFactory
  let recipientFactory: RecipientFactory
  let prisma: PrismaService

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [CourierFactory, OrderFactory, RecipientFactory],
    }).compile()

    app = moduleRef.createNestApplication()
    await app.init()

    jwtService = moduleRef.get(JwtService)
    courierFactory = moduleRef.get(CourierFactory)
    orderFactory = moduleRef.get(OrderFactory)
    recipientFactory = moduleRef.get(RecipientFactory)
    prisma = moduleRef.get(PrismaService)
  })

  afterEach(() => {
    DomainEvents.shouldRun = false
  })

  afterAll(async () => {
    await app.close()
  })

  it('[PATCH] /orders/:id/pick-up', async () => {
    const courier = await courierFactory.makeCourier()
    const recipient = await recipientFactory.makeRecipient()
    const order = await orderFactory.makeOrder({ recipientId: recipient.id })

    const accessToken = await jwtService.signAsync({
      sub: courier.id.toString(),
      role: courier.role,
    })

    const response = await request(app.getHttpServer())
      .patch(`/orders/${order.id.toString()}/pick-up`)
      .set('Authorization', `Bearer ${accessToken}`)

    expect(response.statusCode).toBe(204)
  })

  it('[PATCH] /orders/:id/pick-up - should save a notification for the recipient', async () => {
    DomainEvents.shouldRun = true

    const courier = await courierFactory.makeCourier()
    const recipient = await recipientFactory.makeRecipient()
    const order = await orderFactory.makeOrder({ recipientId: recipient.id })

    const accessToken = await jwtService.signAsync({
      sub: courier.id.toString(),
      role: courier.role,
    })

    const response = await request(app.getHttpServer())
      .patch(`/orders/${order.id.toString()}/pick-up`)
      .set('Authorization', `Bearer ${accessToken}`)

    expect(response.statusCode).toBe(204)

    await vi.waitFor(async () => {
      const notifications = await prisma.notification.findMany({
        where: { recipientId: recipient.id.toString() },
      })

      expect(notifications).toHaveLength(1)
    })
  })
})
