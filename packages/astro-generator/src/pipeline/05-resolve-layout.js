export function resolveLayoutForTemplate(templateId) {
    switch (templateId) {
        case 'landing-page':
        case 'landing':
            return {
                layoutName: 'LandingLayout',
                templateFileName: 'LandingLayout.astro'
            };
        case 'content-page':
        case 'content':
        case 'editorial':
            return {
                layoutName: 'ContentLayout',
                templateFileName: 'ContentLayout.astro'
            };
        case 'default':
        default:
            return {
                layoutName: 'DefaultLayout',
                templateFileName: 'DefaultLayout.astro'
            };
    }
}
