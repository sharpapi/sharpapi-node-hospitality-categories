const { version } = require('../package.json');

const STATUS_URL = 'https://sharpapi.com/api/v1/tth/hospitality_product_categories/job/status/abc';

function freshService() {
  let SharpApiHospitalityCategoriesService;
  jest.isolateModules(() => {
    ({ SharpApiHospitalityCategoriesService } = require('../src'));
  });
  const service = new SharpApiHospitalityCategoriesService('test-api-key');
  const makeRequest = jest.spyOn(service, 'makeRequest').mockResolvedValue({ data: { status_url: STATUS_URL } });
  return { service, makeRequest };
}

describe('SharpApiHospitalityCategoriesService', () => {
  let warn;

  beforeEach(() => {
    warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    warn.mockRestore();
  });

  test('posts only the product name to /tth/hospitality_product_categories and returns the status URL', async () => {
    const { service, makeRequest } = freshService();

    const statusUrl = await service.hospitalityProductCategories('Hotel Arts Barcelona');

    expect(makeRequest).toHaveBeenCalledWith('POST', '/tth/hospitality_product_categories', { content: 'Hotel Arts Barcelona' });
    expect(statusUrl).toBe(STATUS_URL);
  });

  test('sends the optional parameters under their API field names', async () => {
    const { service, makeRequest } = freshService();

    await service.hospitalityProductCategories('Hotel Arts Barcelona', 'Barcelona', 'Spain', 'German', 4, 'neutral', 'Beach hotel.');

    expect(makeRequest).toHaveBeenCalledWith('POST', '/tth/hospitality_product_categories', {
      content: 'Hotel Arts Barcelona',
      city: 'Barcelona',
      country: 'Spain',
      language: 'German',
      max_quantity: 4,
      voice_tone: 'neutral',
      context: 'Beach hotel.',
    });
  });

  test('warns once that the endpoint is deprecated', async () => {
    const { service } = freshService();

    await service.hospitalityProductCategories('Hotel Arts Barcelona');
    await service.hospitalityProductCategories('Hotel Arts Barcelona');

    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toContain('2027-06-16');
  });

  test('sends the package version in the User-Agent', () => {
    const { service } = freshService();

    expect(service.userAgent).toBe(`@sharpapi/sharpapi-node-hospitality-categories/${version}`);
  });
});
