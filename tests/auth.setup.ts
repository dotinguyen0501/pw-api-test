import {test as setup} from '@playwright/test'
import user from '../.auth/user.json'
import fs from 'fs'
const authFile = '.auth/user.json'
setup('auth setup', async ({request}) => {
    const response = await request.post('https://conduit-api.bondaracademy.com/api/users/login', {
          data: { user: { email: 'testpw1211@test.com', password: '12345678' } },
        })
        
        const responseBody = await response.json()
        const accessToken = responseBody.user.token
        //save token for UI login state
        user.origins[0].localStorage[0].value = accessToken
        fs.writeFileSync(authFile, JSON.stringify(user))
        //save token for API tests
        fs.writeFileSync('.auth/token.txt', accessToken)

        //process.env['ACCESS_TOKEN'] = accessToken
})