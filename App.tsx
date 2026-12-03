
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, TextInput, View, Pressable, FlatList } from 'react-native';
import { useState } from 'react';

type Categorie = 'Cours' | 'Transport' | 'Vie';
type Filtre = 'Toutes' | 'En attente';

type Depense = {
  id: number,
  libelle: string,
  montant: number,
  categorie: Categorie,
  validee: boolean
};

export default function App() {
  const [libelle, setLibelle] = useState('');
  const [montant, setMontant] = useState('');
  const [categorie, setCategorie] = useState<Categorie>('Transport');
  const [message, setMessage] = useState('');
  const [idEnEdition, setIdEnEdition] = useState<number | null>(null);
  const [filtre, setFiltre] = useState<Filtre>('Toutes');

  const [depenses, setDepenses] = useState<Depense[]>([
    {id: 1, libelle: 'Cahier', montant: 35, categorie: 'Cours', validee: true},
    {id: 2, libelle: 'Transport', montant: 20, categorie: 'Transport', validee: false},
    {id: 3, libelle: 'Livre', montant: 120, categorie: 'Cours', validee: true},
    {id: 4, libelle: 'Café', montant: 15, categorie: 'Vie', validee: false}
  ]);

  const budget = 200;

  const nombreDepenses = depenses.length;

  const montantTotal = depenses.reduce((total, d) => total + d.montant, 0);

  const montantValide = depenses
    .filter((d) => d.validee)
    .reduce((total, d) => total + d.montant, 0);

  const montantAttente = depenses
    .filter((d) => d.validee === false)
    .reduce((total, d) => total + d.montant, 0);

  const budgetRestant = budget - montantTotal;

  const depensesFiltrees = depenses.filter((d) => {
    if (filtre === 'Toutes') {
      return true;
    } else {
      return d.validee === false;
    }
  });

  function annuler() {
    setIdEnEdition(null);
    setLibelle('');
    setMontant('');
    setCategorie('Transport');
    setMessage('');
  }

  function ajouter() {
    const valeur = Number(montant);

    if (libelle.trim() === '' || montant.trim() === '' || isNaN(valeur) || valeur <= 0 || !Number.isInteger(valeur)) {
      setMessage('Informations invalides.');
      return;
    }

    if (idEnEdition !== null) {
      setDepenses((avant) => avant.map((d) => {
        if (d.id === idEnEdition) {
          return {
            ...d,
            libelle: libelle.trim(),
            montant: valeur,
            categorie: categorie
          };
        }
        return d;
      }));

      setMessage('Dépense modifiée.');
    } 
    else {
      const nouvelleDepense: Depense = {
        id: Date.now(),
        libelle: libelle.trim(),
        montant: valeur,
        categorie: categorie,
        validee: false
      };

      setDepenses((avant) => [...avant, nouvelleDepense]);
      setMessage('Dépense ajoutée.');
    }

    setIdEnEdition(null);
    setLibelle('');
    setMontant('');
    setCategorie('Transport');
  }

  function modifier(item: Depense) {
    setIdEnEdition(item.id);
    setLibelle(item.libelle);
    setMontant(String(item.montant));
    setCategorie(item.categorie);
    setMessage('');
  }

  function changerStatut(id: number) {
    setDepenses((avant) =>
      avant.map((d) => {
        if (d.id === id) {
          return {...d, validee: !d.validee};
        }
        return d;
      })
    );
  }

  function supprimer(id: number) {
    setDepenses((avant) => avant.filter((d) => d.id !== id));

    if (idEnEdition === id) {
      annuler();
    }
  }

  return (
    <View style={styles.container}>
      <StatusBar style="auto" />

      <FlatList
        data={depensesFiltrees}
        keyExtractor={(item) => String(item.id)}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.titre}>CampusBudget</Text>

            <Text>Nombre de dépenses : {nombreDepenses}</Text>
            <Text>Total : {montantTotal} MAD</Text>
            <Text>Montant validé : {montantValide} MAD</Text>
            <Text>Montant en attente : {montantAttente} MAD</Text>

            {budgetRestant >= 0 ?
              <Text>Budget restant : {budgetRestant} MAD</Text>
              :
              <Text>Budget dépassé de {Math.abs(budgetRestant)} MAD</Text>
            }

            <TextInput
              style={styles.input}
              placeholder="Libellé"
              value={libelle}
              onChangeText={setLibelle}
            />

            <TextInput
              style={styles.input}
              placeholder="Montant"
              value={montant}
              onChangeText={setMontant}
              keyboardType="decimal-pad"
            />

            <Text>Catégorie : {categorie}</Text>

            <View style={styles.ligne}>
              <Pressable onPress={() => setCategorie('Cours')}>
                <Text>Cours</Text>
              </Pressable>

              <Pressable onPress={() => setCategorie('Transport')}>
                <Text>Transport</Text>
              </Pressable>

              <Pressable onPress={() => setCategorie('Vie')}>
                <Text>Vie</Text>
              </Pressable>
            </View>

            <Pressable onPress={ajouter}>
              <Text>{idEnEdition !== null ? 'Enregistrer' : 'Ajouter'}</Text>
            </Pressable>

            {idEnEdition !== null && (
              <Pressable onPress={annuler}>
                <Text>Annuler</Text>
              </Pressable>
            )}

            <Text>{message}</Text>

            <Text style={styles.titre}>Liste des dépenses</Text>

            <View style={styles.ligne}>
              <Pressable onPress={() => setFiltre('Toutes')}>
                <Text>Toutes</Text>
              </Pressable>

              <Pressable onPress={() => setFiltre('En attente')}>
                <Text>En attente</Text>
              </Pressable>
            </View>
          </View>
        }
        renderItem={({item}) => (
          <View style={styles.carte}>
            <Text>{item.libelle} : {item.montant} MAD</Text>
            <Text>{item.categorie}</Text>
            <Text>{item.validee ? 'Validée' : 'En attente'}</Text>

            <View style={styles.ligne}>
              <Pressable onPress={() => changerStatut(item.id)}>
                <Text>{item.validee ? 'Remettre en attente' : 'Valider'}</Text>
              </Pressable>

              <Pressable onPress={() => modifier(item)}>
                <Text>Modifier</Text>
              </Pressable>

              <Pressable onPress={() => supprimer(item.id)}>
                <Text>Supprimer</Text>
              </Pressable>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <Text>Aucune dépense à afficher.</Text>
        }
        contentContainerStyle={styles.liste}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 15
  },
  header: {
    gap: 12
  },
  titre: {
    fontSize: 20,
    fontWeight: 'bold'
  },
  input: {
    borderWidth: 1,
    padding: 10,
    width: '100%'
  },
  ligne: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 15,
    flexWrap: 'wrap'
  },
  carte: {
    padding: 12,
    gap: 10,
    borderBottomWidth: 1,
    borderColor: '#ccc',
    marginTop: 10
  },
  liste: {
    flexGrow: 1,
    gap: 10,
    paddingBottom: 20
  }
});
