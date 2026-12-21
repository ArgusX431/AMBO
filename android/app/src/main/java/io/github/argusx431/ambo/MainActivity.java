package io.github.argusx431.ambo;

import android.os.Bundle;
import android.view.WindowManager;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    /**
     * Pantalla privada (AMBO-109): la app maneja datos de pacientes, así que no se permiten capturas ni grabaciones
     * de pantalla, y en "apps recientes" se ve en blanco.
     */
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setFlags(WindowManager.LayoutParams.FLAG_SECURE, WindowManager.LayoutParams.FLAG_SECURE);
    }
}
